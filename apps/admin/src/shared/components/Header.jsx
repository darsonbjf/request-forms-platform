import React from "react";
import { Box, Heading, Flex, IconButton, Text, Tooltip } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { FiHome, FiLogOut } from "react-icons/fi";

const Header = ({ title = "Request Forms", subtitle }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <Box
      as="header"
      bg="white"
      w="100%"
      minH="64px"
      px={{ base: 4, md: 6 }}
      py={3}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      borderBottom="1px solid"
      borderColor="gray.200"
    >
      <Box minW={0}>
        <Heading as="h1" size="md" color="gray.900" noOfLines={1}>
          {title}
        </Heading>
        {subtitle && (
          <Text color="gray.500" fontSize="sm" noOfLines={1} mt={1}>
            {subtitle}
          </Text>
        )}
      </Box>
      <Flex gap={2}>
        <Tooltip label="Início">
          <IconButton
            aria-label="Ir para início"
            icon={<FiHome />}
            variant="ghost"
            onClick={() => navigate('/home')}
          />
        </Tooltip>
        <Tooltip label="Sair">
          <IconButton
            aria-label="Sair"
            icon={<FiLogOut />}
            colorScheme="red"
            variant="ghost"
            onClick={handleLogout}
          />
        </Tooltip>
      </Flex>
    </Box>
  );
};

export default Header;
