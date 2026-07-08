import React, { useState, useEffect } from 'react';
import { Box, useToast, Flex, Heading, Text, Tabs, TabList, TabPanels, Tab, TabPanel } from '@chakra-ui/react';
import Header from '../shared/components/Header';
import Sidebar from '../shared/components/Sidebar';
import BoxManagement from '../shared/components/BoxManagement';
import {
  getUnidades, getCargos, getServicos, getSistemas,
  createCargo, updateCargo, deleteCargo,
  createUnidade, updateUnidade, deleteUnidade,
  createServico, updateServico, deleteServico,
  createSistema, updateSistema, deleteSistema
} from '../shared/api/api.js';

const Gerenciamento = () => {
  const [dados, setDados] = useState({ unidades: [], cargos: [], servicos: [], sistemas: [] });
  const toast = useToast();

  const handleAdd = async (section, novoNome) => {
    if (!novoNome?.trim()) return;
    try {
      switch (section) {
        case 'cargos':
          await createCargo({ cargo: novoNome.trim() });
          break;
        case 'unidades':
          await createUnidade({ unidade: novoNome.trim() });
          break;
        case 'servicos':
          await createServico({ servico: novoNome.trim() });
          break;
        case 'sistemas':
          await createSistema({ sistema: novoNome.trim() });
          break;
        default:
          return;
      }
      fetchData(section);
      toast({
        title: "Sucesso",
        description: `${section.slice(0, -1)} adicionado com sucesso`,
        status: "success",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: `Erro ao adicionar ${section.slice(0, -1)}`,
        status: "error",
        duration: 3000,
      });
    }
  };

  const handleEdit = async (item) => {
    try {
      if (item.cargo) {
        await updateCargo(item.id, { cargo: item.cargo.trim() });
        fetchData('cargos');
      } else if (item.unidade) {
        await updateUnidade(item.id, { unidade: item.unidade.trim() });
        fetchData('unidades');
      } else if (item.servico) {
        await updateServico(item.id, { servico: item.servico.trim() });
        fetchData('servicos');
      } else if (item.sistema) {
        await updateSistema(item.id, { sistema: item.sistema.trim() });
        fetchData('sistemas');
      }
      toast({
        title: "Sucesso",
        description: "Item atualizado com sucesso",
        status: "success",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao atualizar item",
        status: "error",
        duration: 3000,
      });
    }
  };

  const handleDelete = async (item) => {
    try {
      if (item.cargo) {
        await deleteCargo(item.id);
        fetchData('cargos');
      } else if (item.unidade) {
        await deleteUnidade(item.id);
        fetchData('unidades');
      } else if (item.servico) {
        await deleteServico(item.id);
        fetchData('servicos');
      } else if (item.sistema) {
        await deleteSistema(item.id);
        fetchData('sistemas');
      }
      toast({
        title: "Sucesso",
        description: "Item excluído com sucesso",
        status: "success",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao excluir item",
        status: "error",
        duration: 3000,
      });
    }
  };

  const fetchData = async (section) => {
    try {
      let response;
      switch (section) {
        case 'unidades':
          response = await getUnidades();
          break;
        case 'cargos':
          response = await getCargos();
          break;
        case 'servicos':
          response = await getServicos();
          break;
        case 'sistemas':
          response = await getSistemas();
          break;
        default:
          return;
      }
      setDados(prev => ({ ...prev, [section]: response.data }));
    } catch (error) {
      console.error(`Erro ao buscar ${section}:`, error);
      toast({
        title: "Erro",
        description: `Erro ao carregar ${section}`,
        status: "error",
        duration: 3000,
      });
    }
  };

  useEffect(() => {
    ['cargos', 'unidades', 'servicos', 'sistemas'].forEach(fetchData);
  }, []);

  const sections = ['cargos', 'unidades', 'servicos', 'sistemas'];

  return (
    <Flex bg="gray.100" minH="100vh">
      <Sidebar />
      <Box flex="1" minW={0}>
        <Header title="Catálogos" subtitle="Dados usados no formulário público" />
        <Box px={{ base: 4, md: 8 }} py={{ base: 6, md: 8 }}>
          <Heading as="h2" size="lg" color="gray.900" mb={2}>
            Catálogos do formulário
          </Heading>
          <Text color="gray.600" mb={6}>
            Mantenha as opções usadas por cargos, unidades, serviços e sistemas.
          </Text>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="lg" p={{ base: 3, md: 5 }}>
            <Tabs colorScheme="teal" variant="enclosed" isLazy>
              <TabList overflowX="auto" overflowY="hidden">
                {sections.map((section) => (
                  <Tab key={section} textTransform="capitalize" whiteSpace="nowrap">
                    {section}
                  </Tab>
                ))}
              </TabList>
              <TabPanels pt={4}>
                {sections.map((section) => (
                  <TabPanel key={section} px={0}>
                  <BoxManagement
                    titulo={section}
                    dados={dados[section]}
                    onSearch={() => {}}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onAdd={(nome) => handleAdd(section, nome)}
                  />
                  </TabPanel>
                ))}
              </TabPanels>
            </Tabs>
          </Box>
        </Box>
      </Box>
    </Flex>
  );
};

export default Gerenciamento;
