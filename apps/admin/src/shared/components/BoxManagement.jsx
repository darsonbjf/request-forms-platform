import React, { useState } from 'react';
import { 
  Box, Heading, VStack, Text, Flex, IconButton, Input, Select, Button
} from '@chakra-ui/react';
import { DeleteIcon, AddIcon } from '@chakra-ui/icons';
import { FiEdit2 } from 'react-icons/fi';
import Modals from './Modals';

const BoxManagement = ({ titulo, dados, onSearch, onEdit, onDelete, onAdd }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // Estados para controle dos modais:
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const filteredItems = dados.filter(item =>
    (item.unidade || item.cargo || item.servico || item.sistema || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.max(Math.ceil(filteredItems.length / itemsPerPage), 1);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleModalSave = (novoNome) => {
    if (isAddOpen) {
      onAdd(novoNome);
    } else if (isEditOpen && selectedItem) {
      const itemAtualizado = { ...selectedItem };
  
      // Substituir "tipoAtual" por "titulo"
      if (titulo.includes('cargo')) {
        itemAtualizado.cargo = novoNome;
      } else if (titulo.includes('unidade')) {
        itemAtualizado.unidade = novoNome;
      } else if (titulo.includes('servico')) {
        itemAtualizado.servico = novoNome;
      } else if (titulo.includes('sistema')) {
        itemAtualizado.sistema = novoNome;
      }
  
      onEdit(itemAtualizado);
    } else if (isDeleteOpen) {
      onDelete(selectedItem);
    }
  
    setIsAddOpen(false);
    setIsEditOpen(false);
    setIsDeleteOpen(false);
    setSelectedItem(null);
  };
  const handleAddClick = () => {
    setSelectedItem(null);
    setIsAddOpen(true);
  };
  const handleEditClick = (item) => {
    setSelectedItem(item);
    setIsEditOpen(true);
  };
  const handleDeleteClick = (item) => {
    setSelectedItem(item);
    setIsDeleteOpen(true);
  };
  return (
    <>
      <Box 
        bg="white" 
        p={{ base: 4, md: 5 }}
        borderRadius="lg"
        border="1px solid"
        borderColor="gray.200"
        width="100%"
        mx="auto"
      >
        <Flex justifyContent="space-between" alignItems={{ base: 'stretch', sm: 'center' }} gap={3} mb={4} flexDirection={{ base: 'column', sm: 'row' }}>
          <Box>
            <Heading size="sm" color="gray.900" textTransform="capitalize">{titulo}</Heading>
            <Text color="gray.500" fontSize="sm">{filteredItems.length} registros</Text>
          </Box>
          <Button
            leftIcon={<AddIcon />}
            colorScheme="teal"
            onClick={handleAddClick}
            alignSelf={{ base: 'stretch', sm: 'auto' }}
          >
            Adicionar
          </Button>
        </Flex>
        <VStack spacing={3} width="100%">
          <Flex width="100%" align="stretch" gap={3} flexDirection={{ base: 'column', md: 'row' }}>
          <Input
            placeholder="Pesquisar..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onSearch(e.target.value);
            }}
              minH="44px"
          />
          <Select 
            value={itemsPerPage} 
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
              maxW={{ base: '100%', md: '180px' }}
              minH="44px"
          >
            <option value={5}>5 por página</option>
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
          </Select>
          </Flex>
          <VStack spacing={2} align="stretch" width="100%" minHeight="220px">
            {currentItems.map((item, index) => (
              <Flex
                key={index}
                p={3}
                bg="gray.50"
                borderRadius="md"
                border="1px solid"
                borderColor="gray.200"
                justifyContent="space-between"
                alignItems="center"
                gap={3}
                _hover={{ bg: "gray.100" }}
                transition="background 0.2s"
              >
                <Text fontWeight="600" color="gray.800" noOfLines={2}>{item.unidade || item.cargo || item.servico || item.sistema}</Text>
                <Flex>
                  <IconButton
                    icon={<FiEdit2 />}
                    colorScheme="teal"
                    variant="ghost"
                    size="sm"
                    mr={2}
                    onClick={() => handleEditClick(item)}
                    aria-label="Editar"
                  />
                  <IconButton
                    icon={<DeleteIcon />}
                    colorScheme="red"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(item)}
                    aria-label="Excluir"
                  />
                </Flex>
              </Flex>
            ))}
            {currentItems.length === 0 && (
              <Box border="1px dashed" borderColor="gray.300" borderRadius="md" p={6} textAlign="center">
                <Text color="gray.500">Nenhum registro encontrado.</Text>
              </Box>
            )}
          </VStack>
          <Flex 
            justifyContent="center" 
            mt={4} 
            width="100%"
            flexWrap="wrap"
            gap={2}
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i + 1}
                size="sm"
                colorScheme={currentPage === i + 1 ? "teal" : "gray"}
                onClick={() => paginate(i + 1)}
                minW="40px"
              >
                {i + 1}
              </Button>
            ))}
          </Flex>
        </VStack>
      </Box>
      <Modals
        tipoAtual={titulo}
        itemAtual={selectedItem}
        isAddOpen={isAddOpen}
        setIsAddOpen={setIsAddOpen}
        isEditOpen={isEditOpen}
        setIsEditOpen={setIsEditOpen}
        isDeleteOpen={isDeleteOpen}
        setIsDeleteOpen={setIsDeleteOpen}
        onSave={handleModalSave}
      />
    </>
  );
};
export default BoxManagement;
