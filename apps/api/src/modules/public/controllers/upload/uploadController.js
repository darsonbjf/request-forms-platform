import prisma from '../../../../shared/prisma/client.js';
import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Tipo de arquivo não permitido. Apenas PDF, PNG e JPG são aceitos.',
      ),
      false,
    );
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const uploadFields = upload.fields([
  { name: 'file1', maxCount: 1 },
  { name: 'file2', maxCount: 1 },
  { name: 'file3', maxCount: 1 },
]);

const getUploadedFile = (files, fieldName) => {
  return files?.[fieldName] ? files[fieldName][0] : null;
};

const createAttachment = async (file) => {
  if (!file) return null;

  return prisma.anexo.create({
    data: {
      filename: file.originalname,
      anexo: file.buffer.toString('base64'),
      mimetype: file.mimetype,
      size: file.size,
    },
  });
};

const normalizeContato = (value) => {
  if (!value) return null;

  const digits = String(value).replace(/\D/g, '');
  return digits || null;
};

const uploadDocs = async (req, res) => {
  try {
    const ipAddress =
      req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    const file1 = getUploadedFile(req.files, 'file1');
    const file2 = getUploadedFile(req.files, 'file2');
    const file3 = getUploadedFile(req.files, 'file3');
    const {
      sistemaId,
      servicoId,
      cpf,
      nomeCompleto,
      dataNascimento,
      matricula,
      emailPessoal,
      emailFuncional,
      contato,
      unidadeId,
      cargoId,
      observacao,
    } = req.body;

    console.info('Solicitação de upload recebida', {
      sistemaId,
      servicoId,
      unidadeId,
      cargoId,
      arquivos: Object.keys(req.files || {}),
    });

    const resultArquivo = await prisma.sistemasServicosArquivo.findMany({
      where: {
        sistemasServico: {
          sistemaId: parseInt(sistemaId),
          servicoId: parseInt(servicoId),
          cargoId: parseInt(cargoId),
        },
      },
      select: {
        tipoArquivo: true,
      },
    });

    console.info(
      `Tipos de arquivo exigidos encontrados: ${resultArquivo.length}`,
    );

    const anexo1 = await createAttachment(file1);
    const anexo2 = await createAttachment(file2 || file3);

    const sistemaServico = await prisma.sistemasServico.findFirst({
      where: {
        sistemaId: parseInt(sistemaId),
        servicoId: parseInt(servicoId),
        cargoId: parseInt(cargoId),
      },
    });

    if (!sistemaServico) {
      return res
        .status(400)
        .json({ error: 'Sistema e serviço não encontrados' });
    }

    const unidade = await prisma.unidade.findUnique({
      where: { id: parseInt(unidadeId) },
    });

    const cargo = await prisma.cargo.findUnique({
      where: { id: parseInt(cargoId) },
    });

    await prisma.requisicao.create({
      data: {
        cpf,
        nomeCompleto,
        dataNascimento: new Date(dataNascimento),
        matricula,
        emailPessoal,
        emailFuncional,
        contato: normalizeContato(contato),
        unidadeId: unidade ? unidade.id : null,
        cargoId: cargo ? cargo.id : null,
        sistemaServicoId: sistemaServico.id,
        anexo1Id: anexo1 ? anexo1.id : null,
        anexo2Id: anexo2 ? anexo2.id : null,
        observacao: observacao,
        dataSolicitacao: new Date(),
        ipAddress,
      },
    });

    res
      .status(200)
      .json({ message: 'Arquivo enviado e dados registrados com sucesso' });
  } catch (err) {
    console.error('Erro ao enviar arquivo', err);
    res
      .status(500)
      .json({ error: 'Erro ao enviar arquivo', details: err.message });
  }
};

export { uploadDocs, uploadFields };
