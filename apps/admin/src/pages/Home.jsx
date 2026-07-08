import React from 'react';
import { Box, SimpleGrid, Text, VStack, Icon, Flex, Heading } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FiClipboard, FiDatabase } from 'react-icons/fi';
import Sidebar from '../shared/components/Sidebar';
import Header from '../shared/components/Header';

const Home = () => {
  const navigate = useNavigate();

  const items = [
    { icon: FiClipboard, label: "Solicitações", route: "/teste" },
    { icon: FiDatabase, label: "Catálogos", route: "/gerenciamento" },
  ];

  return (
    <Flex bg="gray.100" minH="100vh">
      <Sidebar />
      <Box flex="1" minW={0}>
        <Header title="Início" subtitle="Painel administrativo" />
        <Box px={{ base: 4, md: 8 }} py={{ base: 6, md: 8 }}>
          <Heading as="h2" size="lg" color="gray.900" mb={2}>
            Operações
          </Heading>
          <Text color="gray.600" mb={6}>
            Acesse as áreas de trabalho do painel.
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} maxW="760px">
            {items.map((item, index) => (
              <Box
                key={index}
                as="button"
                type="button"
                p={5}
                borderRadius="lg"
                bg="white"
                border="1px solid"
                borderColor="gray.200"
                textAlign="left"
                cursor="pointer"
                onClick={() => navigate(item.route)}
                _hover={{ borderColor: "teal.300", boxShadow: "sm" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "teal.500" }}
              >
                <VStack spacing={3} align="flex-start">
                  <Box bg="teal.50" color="teal.700" borderRadius="md" p={3}>
                    <Icon as={item.icon} boxSize={5} />
                  </Box>
                  <Text fontWeight="700" color="gray.900">{item.label}</Text>
                </VStack>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </Box>
    </Flex>
  );
};

export default Home;
