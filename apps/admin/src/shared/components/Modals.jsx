import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Text,
} from '@chakra-ui/react';
const Modals = ({
  tipoAtual,
  itemAtual,                   
  isAddOpen,                   
  setIsAddOpen,
  isEditOpen,                 
  setIsEditOpen,
  isDeleteOpen,                
  setIsDeleteOpen,
  onSave,                      
}) => {
  const [nome, setNome] = useState('');

  useEffect(() => {
    if (itemAtual && isEditOpen) {
      setNome(itemAtual.unidade || itemAtual.cargo || itemAtual.servico || itemAtual.sistema || '');
    } else {
      setNome('');
    }
  }, [itemAtual, isEditOpen, isAddOpen]);

  const handleSave = () => {
    onSave(nome);
    onClose();
  };
  const onClose = () => {
    if (setIsAddOpen) setIsAddOpen(false);
    if (setIsEditOpen) setIsEditOpen(false);
    if (setIsDeleteOpen) setIsDeleteOpen(false);
  };
  return (
    <>
      {isAddOpen && (
        <Modal isOpen={isAddOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent borderRadius="lg">
            <ModalHeader>Adicionar {tipoAtual}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <FormControl>
                <FormLabel>Nome</FormLabel>
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={`Nome do ${tipoAtual}`}
                  minH="44px"
              />
              </FormControl>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="teal" onClick={handleSave} isDisabled={!nome.trim()}>
                Adicionar
              </Button>
              <Button onClick={onClose} ml={3}>
                Cancelar
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
      {isEditOpen && (
        <Modal isOpen={isEditOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent borderRadius="lg">
            <ModalHeader>Editar {tipoAtual}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <FormControl>
                <FormLabel>Nome</FormLabel>
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={`Nome do ${tipoAtual}`}
                  minH="44px"
              />
              </FormControl>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="teal" onClick={handleSave} isDisabled={!nome.trim()}>
                Salvar
              </Button>
              <Button onClick={onClose} ml={3}>
                Cancelar
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
      {isDeleteOpen && (
        <Modal isOpen={isDeleteOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent borderRadius="lg">
            <ModalHeader>Excluir {tipoAtual}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <Text>Confirma a exclusão deste item?</Text>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="red" onClick={handleSave}>
                Excluir
              </Button>
              <Button onClick={onClose} ml={3}>
                Cancelar
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </>
  );
};
export default Modals;
