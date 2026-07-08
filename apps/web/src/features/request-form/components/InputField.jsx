import {
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
} from '@chakra-ui/react';

export function InputField({
  id,
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  isInvalid,
  isRequired = true,
  ...inputProps
}) {
  return (
    <FormControl isRequired={isRequired} isInvalid={isInvalid}>
      <FormLabel
        htmlFor={id}
        color="gray.700"
        fontSize="sm"
        fontWeight="600"
        mb={2}
      >
        {label}
      </FormLabel>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        bg="white"
        borderColor="gray.300"
        borderRadius="md"
        minH="44px"
        _hover={{ borderColor: 'gray.400' }}
        _focusVisible={{
          borderColor: 'teal.500',
          boxShadow: '0 0 0 1px var(--chakra-colors-teal-500)',
        }}
        {...inputProps}
      />
      {isInvalid && <FormErrorMessage>{label} inválido.</FormErrorMessage>}
    </FormControl>
  );
}
