import { AttachmentIcon } from '@chakra-ui/icons';
import { Button, FormControl, FormLabel, Input, Text } from '@chakra-ui/react';

export function FileUploadField({
  accept,
  borderColor,
  buttonText,
  fileName,
  inputId,
  isVisible,
  label,
  onChange,
}) {
  if (!isVisible) return null;

  return (
    <FormControl mt={4} isRequired>
      <FormLabel color="gray.700" fontSize="sm" fontWeight="600">
        {label}
      </FormLabel>
      <Input
        id={inputId}
        type="file"
        accept={accept}
        onChange={onChange}
        opacity="0"
        position="absolute"
        zIndex="-1"
      />
      <Button
        as="label"
        htmlFor={inputId}
        leftIcon={<AttachmentIcon />}
        colorScheme="teal"
        variant="outline"
        size="md"
        minH="52px"
        border="1px dashed"
        borderColor={borderColor || 'gray.400'}
        borderRadius="md"
        cursor="pointer"
        _hover={{ bg: 'teal.50', borderColor: 'teal.500' }}
        _active={{ bg: 'teal.100' }}
        display="flex"
        alignItems="center"
        justifyContent="flex-start"
        px={4}
        whiteSpace="normal"
        width="100%"
      >
        <Text noOfLines={2} textAlign="left">
          {fileName || buttonText}
        </Text>
      </Button>
    </FormControl>
  );
}
