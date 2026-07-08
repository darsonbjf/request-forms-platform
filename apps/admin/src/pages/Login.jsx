import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginRequest, verifySession } from "../shared/api/api.js";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  Alert,
  AlertIcon,
  Text,
  VStack,
} from "@chakra-ui/react";
import { FiLogIn } from "react-icons/fi";

function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    verifyToken();
  }, []);

  const verifyToken = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const response = await verifySession({
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          setUser(response.data.user);
          navigate("/home");
        }
      } catch (err) {
        setError("Sessão expirada. Faça login novamente.");
      }
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await loginRequest({
        username,
        password,
      });
      const token = response.data?.token;
      if (token) {
        localStorage.setItem("token", token);
        setUser({ name: username });
        navigate("/home");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Credenciais inválidas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box minH="100vh" bg="gray.100" display="flex" alignItems="center" justifyContent="center" px={4}>
      <Box
        bg="white"
        border="1px solid"
        borderColor="gray.200"
        borderRadius="lg"
        boxShadow="sm"
        width="100%"
        maxW="380px"
        overflow="hidden"
      >
        <Box bg="gray.900" color="white" px={6} py={5}>
          <Heading as="h1" size="md">Painel administrativo</Heading>
          <Text color="gray.300" fontSize="sm" mt={1}>Request Forms Platform</Text>
        </Box>
        <VStack spacing={4} align="stretch" p={6}>
          <FormControl isRequired>
            <FormLabel htmlFor="username" fontSize="sm" fontWeight="600">Usuário</FormLabel>
            <Input id="username" type="text" placeholder="Usuário" minH="44px" value={username} onChange={(e) => setUsername(e.target.value)} />
          </FormControl>
          <FormControl isRequired>
            <FormLabel htmlFor="password" fontSize="sm" fontWeight="600">Senha</FormLabel>
            <Input id="password" type="password" placeholder="Senha" minH="44px" value={password} onChange={(e) => setPassword(e.target.value)} />
          </FormControl>
          {error && (
            <Alert status="error" mt={4}>
              <AlertIcon />
              {error}
            </Alert>
          )}
          <Button
            colorScheme="teal"
            leftIcon={<FiLogIn />}
            onClick={handleLogin}
            width="full"
            minH="44px"
            isDisabled={loading}
            isLoading={loading}
            loadingText="Entrando"
          >
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
}

export default Login;
