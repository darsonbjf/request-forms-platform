import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getUsuarios, downloadAnexo } from '../shared/api/api.js';
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { FiCopy, FiDownload, FiSearch } from 'react-icons/fi';
import Header from '../shared/components/Header';
import Sidebar from '../shared/components/Sidebar';
import { formatDate } from '../shared/utils/date.js';

const Solicitacoes = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [chamadoInput, setChamadoInput] = useState({});
  const [selectedUsuario, setSelectedUsuario] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef();
  const toast = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usuariosResponse = await getUsuarios();
        setUsuarios(usuariosResponse.data.sort((a, b) => b.id - a.id));
      } catch (error) {
        toast({
          title: 'Erro ao carregar solicitações',
          status: 'error',
          duration: 3000,
        });
      }
    };
    fetchData();
  }, [toast]);

  const filteredUsuarios = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return usuarios;

    return usuarios.filter((usuario) => [
      usuario.nomeCompleto,
      usuario.cpf,
      usuario.emailFuncional,
      usuario.servico,
      usuario.sistema,
      usuario.cargo,
      usuario.unidade,
    ].some((value) => String(value || '').toLowerCase().includes(term)));
  }, [searchTerm, usuarios]);

  const handleDownload = async (solicitacaoId, anexoCampo) => {
    try {
      const response = await downloadAnexo(solicitacaoId, anexoCampo);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = URL.createObjectURL(blob);
      const filename = `${anexoCampo}-${solicitacaoId}.${response.headers['content-type'].split('/')[1] || 'file'}`;
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast({
        title: 'Erro ao baixar anexo',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleCopy = async (usuario) => {
    const texto = [
      `Solicitação: ${usuario.id}`,
      `CPF: ${usuario.cpf}`,
      `Nome completo: ${usuario.nomeCompleto}`,
      `Data de nascimento: ${formatDate(new Date(usuario.dataNascimento))}`,
      `Matrícula: ${usuario.matricula}`,
      `Email pessoal: ${usuario.emailPessoal}`,
      `Email funcional: ${usuario.emailFuncional}`,
      `Contato: ${usuario.contato}`,
      `Unidade: ${usuario.unidade || 'N/A'}`,
      `Cargo: ${usuario.cargo || 'N/A'}`,
      `Serviço: ${usuario.servico || 'N/A'}`,
      `Sistema: ${usuario.sistema || 'N/A'}`,
      `Observação: ${usuario.observacao || 'N/A'}`,
      `Anexo 1: ${usuario.anexo1?.filename || 'Nenhum anexo'}`,
      `Anexo 2: ${usuario.anexo2?.filename || 'Nenhum anexo'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(texto);
      toast({ title: 'Dados copiados', status: 'success', duration: 2000 });
    } catch (error) {
      const textArea = document.createElement('textarea');
      textArea.value = texto;
      textArea.style.position = 'fixed';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast({ title: 'Dados copiados', status: 'success', duration: 2000 });
    }
  };

  const handleConfirmChamado = () => {
    if (selectedUsuario) {
      setUsuarios((prevUsuarios) =>
        prevUsuarios.map((usuario) =>
          usuario.id === selectedUsuario.id ? { ...usuario, chamadoId: chamadoInput[selectedUsuario.id] } : usuario
        )
      );
    }
    onClose();
  };

  const handleChamadoChange = (id, value) => {
    setChamadoInput((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleOpenConfirmation = (usuario) => {
    setSelectedUsuario(usuario);
    onOpen();
  };

  return (
    <Flex bg="gray.100" minH="100vh">
      <Sidebar />
      <Box flex="1" minW={0}>
        <Header title="Solicitações" subtitle="Acompanhamento dos formulários recebidos" />
        <Box px={{ base: 4, md: 8 }} py={{ base: 6, md: 8 }}>
          <Flex justify="space-between" gap={4} align={{ base: 'stretch', md: 'center' }} direction={{ base: 'column', md: 'row' }} mb={5}>
            <Box>
              <Heading as="h2" size="lg" color="gray.900">
                Solicitações recebidas
              </Heading>
              <Text color="gray.600" mt={1}>
                {filteredUsuarios.length} registros encontrados
              </Text>
            </Box>
            <InputGroup maxW={{ base: '100%', md: '360px' }}>
              <InputLeftElement pointerEvents="none">
                <FiSearch color="var(--chakra-colors-gray-400)" />
              </InputLeftElement>
              <Input
                bg="white"
                minH="44px"
                placeholder="Buscar por nome, CPF, serviço..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </InputGroup>
          </Flex>

          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="lg" overflow="hidden">
            <TableContainer>
              <Table size="sm">
                <Thead bg="gray.50">
                  <Tr>
                    <Th>ID</Th>
                    <Th>Solicitante</Th>
                    <Th>Serviço</Th>
                    <Th>Contato</Th>
                    <Th>Chamado</Th>
                    <Th>Data</Th>
                    <Th>Anexos</Th>
                    <Th textAlign="right">Ações</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {filteredUsuarios.map((usuario) => (
                    <Tr key={usuario.id} _hover={{ bg: 'gray.50' }}>
                      <Td fontWeight="700">#{usuario.id}</Td>
                      <Td minW="240px">
                        <Text fontWeight="700" color="gray.900">{usuario.nomeCompleto}</Text>
                        <Text fontSize="sm" color="gray.500">{usuario.cpf}</Text>
                      </Td>
                      <Td minW="220px">
                        <Text color="gray.900">{usuario.servico || 'N/A'}</Text>
                        <Text fontSize="sm" color="gray.500">{usuario.sistema || 'N/A'} · {usuario.cargo || 'N/A'}</Text>
                      </Td>
                      <Td minW="220px">
                        <Text>{usuario.emailFuncional}</Text>
                        <Text fontSize="sm" color="gray.500">{usuario.contato || 'N/A'}</Text>
                      </Td>
                      <Td minW="220px">
                        {usuario.chamadoId ? (
                          <Badge colorScheme="teal">{usuario.chamadoId}</Badge>
                        ) : (
                          <HStack>
                            <Input
                              size="sm"
                              placeholder="Nº chamado"
                              value={chamadoInput[usuario.id] || ''}
                              onChange={(e) => handleChamadoChange(usuario.id, e.target.value)}
                            />
                            <Button size="sm" onClick={() => handleOpenConfirmation(usuario)}>
                              OK
                            </Button>
                          </HStack>
                        )}
                      </Td>
                      <Td whiteSpace="nowrap">{formatDate(new Date(usuario.dataSolicitacao), false)}</Td>
                      <Td>
                        <HStack>
                          {usuario.anexo1 && (
                            <Tooltip label="Baixar anexo 1">
                              <IconButton
                                aria-label="Baixar anexo 1"
                                icon={<FiDownload />}
                                size="sm"
                                variant="ghost"
                                colorScheme="teal"
                                onClick={() => handleDownload(usuario.id, 'anexo1')}
                              />
                            </Tooltip>
                          )}
                          {usuario.anexo2 && (
                            <Tooltip label="Baixar anexo 2">
                              <IconButton
                                aria-label="Baixar anexo 2"
                                icon={<FiDownload />}
                                size="sm"
                                variant="ghost"
                                colorScheme="teal"
                                onClick={() => handleDownload(usuario.id, 'anexo2')}
                              />
                            </Tooltip>
                          )}
                          {!usuario.anexo1 && !usuario.anexo2 && <Text color="gray.500">N/A</Text>}
                        </HStack>
                      </Td>
                      <Td textAlign="right">
                        <Tooltip label="Copiar dados">
                          <IconButton
                            aria-label="Copiar dados"
                            icon={<FiCopy />}
                            size="sm"
                            variant="ghost"
                            colorScheme="teal"
                            onClick={() => handleCopy(usuario)}
                          />
                        </Tooltip>
                      </Td>
                    </Tr>
                  ))}
                  {filteredUsuarios.length === 0 && (
                    <Tr>
                      <Td colSpan={8}>
                        <Box textAlign="center" py={10}>
                          <Text color="gray.500">Nenhuma solicitação encontrada.</Text>
                        </Box>
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </Box>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
        <AlertDialogOverlay>
          <AlertDialogContent borderRadius="lg">
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Confirmar chamado
            </AlertDialogHeader>
            <AlertDialogBody>
              Confirma o chamado {chamadoInput[selectedUsuario?.id]} para esta solicitação?
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Cancelar
              </Button>
              <Button colorScheme="teal" onClick={handleConfirmChamado} ml={3}>
                Confirmar
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Flex>
  );
};

export default Solicitacoes;
