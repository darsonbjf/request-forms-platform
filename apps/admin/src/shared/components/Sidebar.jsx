import React, { useEffect, useState } from 'react';
import { Box, Text, VStack, Button, Divider, Icon, HStack } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { getUsers } from '../api/api.js';
import { FiHome, FiLogOut, FiUser } from 'react-icons/fi';

const Sidebar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getUsers();
        if (response.data.length > 0) {
          setUser(response.data[0]);
        }
      } catch (error) {
        console.error("Erro ao buscar dados do usuário:", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <Box
      as="aside"
      w="260px"
      minH="100vh"
      bg="white"
      borderRight="1px solid"
      borderColor="gray.200"
      p={4}
      display={{ base: 'none', lg: 'flex' }}
      flexDirection="column"
      justifyContent="space-between"
      position="sticky"
      top="0"
    >
      <Box>
        <HStack spacing={3} mb={6}>
          <Box bg="teal.50" color="teal.700" borderRadius="md" p={2}>
            <Icon as={FiUser} boxSize={5} />
          </Box>
          <Box minW={0}>
            <Text fontWeight="700" color="gray.900" noOfLines={1}>
              {user?.nome || 'Administrador'}
            </Text>
            <Text fontSize="sm" color="gray.500" noOfLines={1}>
              {user?.nivelPermissao || 'admin'}
            </Text>
          </Box>
        </HStack>

        <VStack align="stretch" spacing={2}>
          <Button justifyContent="flex-start" variant="ghost" leftIcon={<FiHome />} onClick={() => navigate('/home')}>
            Início
          </Button>
        </VStack>
      </Box>

      <Box>
        <Divider mb={4} />
        <Button
          colorScheme="red"
          variant="ghost"
          justifyContent="flex-start"
          leftIcon={<FiLogOut />}
          onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }}
          width="100%"
        >
          Sair
        </Button>
      </Box>
    </Box>
  );
};

export default Sidebar;
