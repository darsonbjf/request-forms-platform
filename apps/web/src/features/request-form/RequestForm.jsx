import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { ToastContainer, toast } from 'react-toastify';
import ReCAPTCHA from 'react-google-recaptcha';
import 'react-toastify/dist/ReactToastify.css';
import {
  FormControl,
  FormLabel,
  Button,
  Box,
  Heading,
  SimpleGrid,
  Flex,
  Alert,
  AlertIcon,
  AlertDescription,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Text,
  Stack,
  Divider,
  Progress,
} from '@chakra-ui/react';
import {
  cpfMask,
  isValidCpf,
  isValidEmail,
  isValidName,
  isValidMatricula,
  isValidContato,
  isValidObservacao,
  isValidEmailFuncional,
} from './validation';
import {
  getCargos,
  getUnidades,
  getServicos,
  getSistemas,
  verificarArquivoNecessario,
  enviarFormulario,
} from './api';

import { handleFileChange } from './fileUpload';
import { FileUploadField } from './components/FileUploadField';
import { InputField } from './components/InputField';
import {
  INFO_MESSAGES,
  REQUIRED_FILE_KEYS,
  UPLOAD_REQUIREMENTS,
} from './constants';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '';
const captchaEnabled = Boolean(RECAPTCHA_SITE_KEY);
const initialTouchedFields = {
  nomeCompleto: false,
  cpf: false,
  emailPessoal: false,
  emailFuncional: false,
  matricula: false,
  contato: false,
};

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '44px',
    borderColor: state.isFocused ? '#319795' : '#CBD5E0',
    borderRadius: '6px',
    boxShadow: state.isFocused ? '0 0 0 1px #319795' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#319795' : '#A0AEC0',
    },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 10,
  }),
};

function toSelectOptions(inputArray, labelKey) {
  return inputArray
    .map((item) => ({
      value: item.id,
      label: item[labelKey],
    }))
    .sort((first, second) => first.label.localeCompare(second.label, 'pt-BR'));
}

function getTodayInputValue() {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60 * 1000;

  return new Date(today.getTime() - timezoneOffset).toISOString().split('T')[0];
}

const RequestForm = () => {
  const [selectedCargos, setSelectedCargos] = useState(null);
  const [optionsCargos, setCargos] = useState([]);
  const [selectedUnidade, setSelectedUnidade] = useState(null);
  const [optionsUnidades, setUnidades] = useState([]);
  const [selectedServicos, setSelectedServicos] = useState(null);
  const [optionsServicos, setServicos] = useState([]);
  const [selectedSistemas, setSelectedSistemas] = useState(null);
  const [optionsSistemas, setSistemas] = useState([]);
  const [cpf, setCpf] = useState('');
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [emailPessoal, setEmailPessoal] = useState('');
  const [emailFuncional, setEmailFuncional] = useState('');
  const [matricula, setMatricula] = useState('');
  const [contato, setContato] = useState('');
  const [obs, setObs] = useState('');
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [file3, setFile3] = useState(null);
  const [fileName1, setFileName1] = useState('');
  const [fileName2, setFileName2] = useState('');
  const [fileName3, setFileName3] = useState('');
  const [borderColor1, setBorderColor1] = useState('');
  const [borderColor2, setBorderColor2] = useState('');
  const [borderColor3, setBorderColor3] = useState('');
  const [captchaValido, setCaptchaValido] = useState(!captchaEnabled);
  const [precisaArquivo, setPrecisaArquivo] = useState([]);
  const [mensagensInformativas, setMensagensInformativas] = useState([]);
  const [isSubmitEnabled, setIsSubmitEnabled] = useState(false);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isCheckingRequirements, setIsCheckingRequirements] = useState(false);
  const [loadError, setLoadError] = useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const isEmailFuncionalRequired = !(
    selectedServicos?.value === 1 && selectedSistemas?.value === 8
  );
  const [touchedFields, setTouchedFields] = useState(initialTouchedFields);
  const serviceSelectionComplete = Boolean(
    selectedServicos && selectedSistemas && selectedCargos,
  );
  const todayInputValue = getTodayInputValue();
  const progressItems = [
    { done: Boolean(selectedCargos) },
    { done: Boolean(selectedUnidade) },
    { done: Boolean(selectedServicos) },
    { done: Boolean(selectedSistemas) },
    { done: Boolean(nomeCompleto) },
    { done: Boolean(cpf) },
    { done: Boolean(dataNascimento) },
    { done: Boolean(emailPessoal) },
    { done: Boolean(emailFuncional), include: isEmailFuncionalRequired },
    { done: Boolean(matricula) },
    { done: Boolean(contato) },
    { done: captchaValido, include: captchaEnabled },
    {
      done: Boolean(file1),
      include: precisaArquivo.includes(REQUIRED_FILE_KEYS.SELFIE),
    },
    {
      done: Boolean(file2),
      include: precisaArquivo.includes(REQUIRED_FILE_KEYS.AUTHORIZATION),
    },
    {
      done: Boolean(file3),
      include: precisaArquivo.includes(REQUIRED_FILE_KEYS.CERTIFICATE),
    },
  ].filter((item) => item.include !== false);
  const completedRequired = progressItems.filter((item) => item.done).length;
  const requiredTotal = progressItems.length;
  const completionPercent = Math.round(
    (completedRequired / requiredTotal) * 100,
  );
  const pendingRequired = Math.max(requiredTotal - completedRequired, 0);
  const canSubmit = Boolean(isSubmitEnabled && !isCheckingRequirements);
  const hasBlockingInfoMessages = mensagensInformativas.length > 0;
  const submitHelperText = isCheckingRequirements
    ? 'Verificando exigências da solicitação.'
    : hasBlockingInfoMessages
      ? 'Esta combinação exige uma ação complementar antes do envio.'
      : canSubmit
        ? 'Tudo pronto para enviar.'
        : pendingRequired === 1
          ? 'Falta 1 item obrigatório.'
          : `Faltam ${pendingRequired} itens obrigatórios.`;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadError('');
        const [cargos, unidades, servicos, sistemas] = await Promise.all([
          getCargos(),
          getUnidades(),
          getServicos(),
          getSistemas(),
        ]);
        setCargos(toSelectOptions(cargos.data, 'cargo'));
        setUnidades(toSelectOptions(unidades.data, 'unidade'));
        setServicos(toSelectOptions(servicos.data, 'servico'));
        setSistemas(toSelectOptions(sistemas.data, 'sistema'));
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
        setLoadError('Não foi possível carregar os dados do formulário.');
      } finally {
        setIsLoadingOptions(false);
      }
    };

    fetchData();
  }, []);

  const clearFileSelections = () => {
    setFile1(null);
    setFile2(null);
    setFile3(null);
    setFileName1('');
    setFileName2('');
    setFileName3('');
    setBorderColor1('');
    setBorderColor2('');
    setBorderColor3('');
  };

  const loadRequiredFiles = async () => {
    if (!serviceSelectionComplete) {
      setIsCheckingRequirements(false);
      setPrecisaArquivo([]);
      setMensagensInformativas([]);
      return;
    }

    setIsCheckingRequirements(true);

    try {
      const response = await verificarArquivoNecessario(
        selectedServicos,
        selectedSistemas,
        selectedCargos,
      );

      const arquivosNecessarios = response.data.arquivos || [];
      const arquivosUpload = arquivosNecessarios.filter((arquivo) =>
        Object.values(REQUIRED_FILE_KEYS).includes(arquivo),
      );
      const mensagens = arquivosNecessarios.filter((arquivo) =>
        ['PROTOCOLO', 'FORMULARIO COMPLEMENTAR', 'CONTATO SUPORTE'].includes(
          arquivo,
        ),
      );

      setPrecisaArquivo(arquivosUpload);
      setMensagensInformativas(mensagens);
    } catch (error) {
      console.error('Erro ao verificar necessidade de arquivo:', error);
      toast.error('Erro ao verificar necessidade de arquivo.');
    } finally {
      setIsCheckingRequirements(false);
    }
  };

  const onCaptchaChange = (value) => {
    if (value) {
      setCaptchaValido(true);
    } else {
      setCaptchaValido(false);
      toast.error('Por favor, complete o reCAPTCHA.');
    }
  };

  useEffect(() => {
    clearFileSelections();
    loadRequiredFiles();
  }, [selectedServicos, selectedSistemas, selectedCargos]);

  useEffect(() => {
    const checkFormCompletion = () => {
      const allFieldsFilled =
        cpf &&
        nomeCompleto &&
        dataNascimento &&
        emailPessoal &&
        (isEmailFuncionalRequired ? emailFuncional : true) &&
        matricula &&
        contato &&
        selectedServicos &&
        selectedSistemas &&
        selectedCargos &&
        selectedUnidade &&
        captchaValido &&
        (!precisaArquivo.includes(REQUIRED_FILE_KEYS.SELFIE) || file1) &&
        (!precisaArquivo.includes(REQUIRED_FILE_KEYS.AUTHORIZATION) || file2) &&
        (!precisaArquivo.includes(REQUIRED_FILE_KEYS.CERTIFICATE) || file3) &&
        !isCheckingRequirements &&
        mensagensInformativas.length === 0;

      setIsSubmitEnabled(Boolean(allFieldsFilled));
    };

    checkFormCompletion();
  }, [
    cpf,
    nomeCompleto,
    dataNascimento,
    emailPessoal,
    emailFuncional,
    matricula,
    contato,
    selectedServicos,
    selectedSistemas,
    selectedCargos,
    selectedUnidade,
    file1,
    file2,
    file3,
    precisaArquivo,
    mensagensInformativas,
    captchaValido,
    isCheckingRequirements,
  ]);

  const handleBlur = (field, value) => {
    if (value.trim() !== '') {
      setTouchedFields((prevState) => ({ ...prevState, [field]: true }));
    }
  };

  const resetForm = () => {
    setSelectedCargos(null);
    setSelectedUnidade(null);
    setSelectedServicos(null);
    setSelectedSistemas(null);
    setCpf('');
    setNomeCompleto('');
    setDataNascimento('');
    setEmailPessoal('');
    setEmailFuncional('');
    setMatricula('');
    setContato('');
    setObs('');
    clearFileSelections();
    setPrecisaArquivo([]);
    setMensagensInformativas([]);
    setIsCheckingRequirements(false);
    setIsFormSubmitted(false);
    setTouchedFields(initialTouchedFields);
    setCaptchaValido(!captchaEnabled);
  };

  const handleSuccessClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isValidCpf(cpf)) {
      toast.error('CPF inválido!');
      return;
    }

    if (!isValidEmail(emailPessoal)) {
      toast.error('E-mail pessoal inválido!');
      return;
    }

    if (isEmailFuncionalRequired && !isValidEmailFuncional(emailFuncional)) {
      toast.error('E-mail Funcional inválido!');
      return;
    }

    if (!isValidMatricula(matricula)) {
      toast.error('Matrícula inválida!');
      return;
    }

    if (captchaEnabled && !captchaValido) {
      alert('Por favor, complete o reCAPTCHA.');
      return;
    }

    const formData = new FormData();
    formData.append('servicoId', selectedServicos.value);
    formData.append('sistemaId', selectedSistemas.value);
    formData.append(
      'unidadeId',
      selectedUnidade ? selectedUnidade.value : null,
    );
    formData.append('cargoId', selectedCargos ? selectedCargos.value : null);
    formData.append('cpf', cpf);
    formData.append('nomeCompleto', nomeCompleto);
    formData.append('dataNascimento', dataNascimento);
    formData.append('emailPessoal', emailPessoal);
    formData.append('emailFuncional', emailFuncional);
    formData.append('matricula', matricula);
    formData.append('contato', contato);
    formData.append('observacao', obs);
    if (file1) formData.append('file1', file1);
    if (file2) formData.append('file2', file2);
    if (file3) formData.append('file3', file3);

    try {
      setIsFormSubmitted(true);
      await enviarFormulario(formData);
      toast.success('Formulário enviado com sucesso!');
      onOpen();
    } catch (error) {
      toast.error('Erro ao enviar o formulário. Tente novamente.');
      setIsFormSubmitted(false);
    }
  };

  const commonSelectProps = {
    styles: selectStyles,
    isLoading: isLoadingOptions,
    isClearable: true,
    noOptionsMessage: () =>
      isLoadingOptions ? 'Carregando...' : 'Nenhuma opção disponível',
  };

  return (
    <Flex
      minH="100vh"
      bg="gray.100"
      align="flex-start"
      justify="center"
      px={{ base: 4, md: 6 }}
      py={{ base: 6, md: 10 }}
    >
      <Box
        bg="white"
        border="1px solid"
        borderColor="gray.200"
        borderRadius="lg"
        boxShadow="sm"
        maxW="1040px"
        w="100%"
        overflow="hidden"
      >
        <ToastContainer />
        <Box
          bg="gray.900"
          color="white"
          px={{ base: 5, md: 8 }}
          py={{ base: 5, md: 6 }}
        >
          <Text
            fontSize="sm"
            color="teal.200"
            fontWeight="700"
            textTransform="uppercase"
          >
            Formulário de atendimento
          </Text>
          <Heading as="h1" size={{ base: 'md', md: 'lg' }} mt={1}>
            Solicitações de serviços
          </Heading>
        </Box>

        <Box px={{ base: 5, md: 8 }} py={{ base: 5, md: 7 }}>
          {loadError && (
            <Alert status="error" mb={5} borderRadius="md">
              <AlertIcon />
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing={7}>
              <Box>
                <Flex justify="space-between" align="center" gap={3} mb={2}>
                  <Text fontSize="sm" fontWeight="700" color="gray.700">
                    Progresso do formulário
                  </Text>
                  <Text fontSize="sm" color="gray.500" whiteSpace="nowrap">
                    {completedRequired}/{requiredTotal}
                  </Text>
                </Flex>
                <Progress
                  value={completionPercent}
                  size="sm"
                  colorScheme="teal"
                  borderRadius="full"
                  bg="gray.100"
                />
              </Box>

              <Box>
                <Heading as="h2" size="sm" color="gray.800" mb={4}>
                  Serviço solicitado
                </Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                  <FormControl isRequired>
                    <FormLabel>Cargo</FormLabel>
                    <Select
                      id="cargo"
                      value={selectedCargos}
                      onChange={(option) => setSelectedCargos(option)}
                      options={optionsCargos}
                      placeholder="Selecione o Cargo"
                      {...commonSelectProps}
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Unidade</FormLabel>
                    <Select
                      id="unidade"
                      value={selectedUnidade}
                      onChange={(option) => setSelectedUnidade(option)}
                      options={optionsUnidades}
                      placeholder="Selecione a Unidade"
                      {...commonSelectProps}
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Serviço</FormLabel>
                    <Select
                      id="servico"
                      value={selectedServicos}
                      onChange={(option) => setSelectedServicos(option)}
                      options={optionsServicos}
                      placeholder="Selecione o Serviço"
                      {...commonSelectProps}
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Sistema</FormLabel>
                    <Select
                      id="sistema"
                      value={selectedSistemas}
                      onChange={(option) => setSelectedSistemas(option)}
                      options={optionsSistemas}
                      placeholder="Selecione o Sistema"
                      {...commonSelectProps}
                    />
                  </FormControl>
                </SimpleGrid>

                {serviceSelectionComplete && (
                  <Alert
                    status={
                      isCheckingRequirements
                        ? 'info'
                        : mensagensInformativas.length > 0
                          ? 'info'
                          : precisaArquivo.length > 0
                            ? 'warning'
                            : 'success'
                    }
                    mt={5}
                    borderRadius="md"
                    alignItems="flex-start"
                  >
                    <AlertIcon mt={1} />
                    <AlertDescription>
                      {isCheckingRequirements
                        ? 'Verificando as exigências de anexos para esta combinação.'
                        : mensagensInformativas.length > 0
                          ? 'Esta combinação exige uma ação complementar antes do envio.'
                          : precisaArquivo.length > 0
                            ? precisaArquivo.length === 1
                              ? 'Esta solicitação exige 1 anexo obrigatório.'
                              : `Esta solicitação exige ${precisaArquivo.length} anexos obrigatórios.`
                            : 'Esta combinação não exige anexos obrigatórios.'}
                    </AlertDescription>
                  </Alert>
                )}
              </Box>

              <Divider />

              <Box>
                <Heading as="h2" size="sm" color="gray.800" mb={4}>
                  Dados do solicitante
                </Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                  <InputField
                    id="nomeCompleto"
                    label="Nome Completo"
                    value={nomeCompleto}
                    onChange={(e) => isValidName(e, setNomeCompleto)}
                    onBlur={() => handleBlur('nomeCompleto', nomeCompleto)}
                    isInvalid={!nomeCompleto && touchedFields.nomeCompleto}
                    placeholder="Nome Completo"
                  />
                  <InputField
                    id="cpf"
                    label="CPF"
                    value={cpf}
                    onChange={(e) => setCpf(cpfMask(e.target.value))}
                    onBlur={() => handleBlur('cpf', cpf)}
                    isInvalid={touchedFields.cpf && !isValidCpf(cpf)}
                    placeholder="000.000.000-00"
                  />
                  <InputField
                    id="dataNascimento"
                    label="Data de Nascimento"
                    value={dataNascimento}
                    onChange={(e) => setDataNascimento(e.target.value)}
                    type="date"
                    max={todayInputValue}
                  />
                  <InputField
                    id="emailPessoal"
                    label="E-mail Pessoal"
                    value={emailPessoal}
                    onChange={(e) => setEmailPessoal(e.target.value)}
                    onBlur={() => handleBlur('emailPessoal', emailPessoal)}
                    isInvalid={
                      touchedFields.emailPessoal && !isValidEmail(emailPessoal)
                    }
                    placeholder="E-mail Pessoal"
                  />
                  <InputField
                    id="emailFuncional"
                    label="E-mail Funcional"
                    value={emailFuncional}
                    onChange={(e) => setEmailFuncional(e.target.value)}
                    onBlur={() => handleBlur('emailFuncional', emailFuncional)}
                    isInvalid={
                      touchedFields.emailFuncional &&
                      !isValidEmailFuncional(emailFuncional)
                    }
                    placeholder="E-mail Funcional"
                    isRequired={isEmailFuncionalRequired}
                  />
                  <InputField
                    id="matricula"
                    label="Matrícula"
                    value={matricula}
                    onChange={(e) => {
                      const newValue = e.target.value.toUpperCase();
                      if (newValue === '' || isValidMatricula(newValue)) {
                        setMatricula(newValue);
                      }
                    }}
                    onBlur={() => handleBlur('matricula', matricula)}
                    isInvalid={
                      touchedFields.matricula &&
                      (matricula.length === 0 || !isValidMatricula(matricula))
                    }
                    placeholder="Matrícula"
                  />
                  <InputField
                    id="contato"
                    label="Contato"
                    value={contato}
                    onChange={(e) => isValidContato(e, setContato)}
                    onBlur={() => handleBlur('contato', contato)}
                    isInvalid={touchedFields.contato && !contato}
                    placeholder="(00) 00000-0000"
                  />
                  <InputField
                    id="observacao"
                    label="Observação"
                    value={obs}
                    onChange={(e) => isValidObservacao(e, setObs)}
                    isRequired={false}
                    placeholder="Observação"
                  />
                </SimpleGrid>
              </Box>

              {precisaArquivo.length > 0 && (
                <Box>
                  <Heading as="h2" size="sm" color="gray.800" mb={1}>
                    Anexos obrigatórios
                  </Heading>
                  <Text fontSize="sm" color="gray.500" mb={4}>
                    Arquivos em PDF, JPG ou PNG com até 5 MB.
                  </Text>

                  <FileUploadField
                    {...UPLOAD_REQUIREMENTS[REQUIRED_FILE_KEYS.SELFIE]}
                    borderColor={borderColor1}
                    fileName={fileName1}
                    isVisible={precisaArquivo.includes(
                      REQUIRED_FILE_KEYS.SELFIE,
                    )}
                    onChange={(event) =>
                      handleFileChange(
                        event,
                        setFile1,
                        setFileName1,
                        setBorderColor1,
                      )
                    }
                  />

                  <FileUploadField
                    {...UPLOAD_REQUIREMENTS[REQUIRED_FILE_KEYS.AUTHORIZATION]}
                    borderColor={borderColor2}
                    fileName={fileName2}
                    isVisible={precisaArquivo.includes(
                      REQUIRED_FILE_KEYS.AUTHORIZATION,
                    )}
                    onChange={(event) =>
                      handleFileChange(
                        event,
                        setFile2,
                        setFileName2,
                        setBorderColor2,
                      )
                    }
                  />

                  <FileUploadField
                    {...UPLOAD_REQUIREMENTS[REQUIRED_FILE_KEYS.CERTIFICATE]}
                    borderColor={borderColor3}
                    fileName={fileName3}
                    isVisible={precisaArquivo.includes(
                      REQUIRED_FILE_KEYS.CERTIFICATE,
                    )}
                    onChange={(event) =>
                      handleFileChange(
                        event,
                        setFile3,
                        setFileName3,
                        setBorderColor3,
                      )
                    }
                  />
                </Box>
              )}

              {mensagensInformativas.map((msg, index) => (
                <Alert
                  key={index}
                  status="info"
                  variant="subtle"
                  borderRadius="md"
                >
                  <AlertIcon />
                  <AlertDescription color="blue.800">
                    {INFO_MESSAGES[msg]}
                  </AlertDescription>
                </Alert>
              ))}

              <Modal isOpen={isOpen} onClose={handleSuccessClose}>
                <ModalOverlay />
                <ModalContent>
                  <ModalHeader>Solicitação enviada</ModalHeader>
                  <ModalCloseButton />
                  <ModalBody>
                    Solicitação recebida. Acompanhe pelo canal de atendimento
                    configurado.
                  </ModalBody>
                  <ModalFooter>
                    <Button colorScheme="teal" onClick={handleSuccessClose}>
                      Fechar
                    </Button>
                  </ModalFooter>
                </ModalContent>
              </Modal>

              {captchaEnabled && (
                <Box display="flex" justifyContent="center" alignItems="center">
                  <ReCAPTCHA
                    sitekey={RECAPTCHA_SITE_KEY}
                    onChange={onCaptchaChange}
                  />
                </Box>
              )}

              <Button
                type="submit"
                colorScheme="teal"
                size="lg"
                minH="48px"
                isDisabled={!canSubmit || isFormSubmitted}
                isLoading={isFormSubmitted}
                loadingText="Enviando"
                width="100%"
              >
                Enviar solicitação
              </Button>
              <Text
                textAlign="center"
                fontSize="sm"
                color={canSubmit ? 'teal.700' : 'gray.500'}
              >
                {submitHelperText}
              </Text>
            </Stack>
          </form>
        </Box>
      </Box>
    </Flex>
  );
};

export default RequestForm;
