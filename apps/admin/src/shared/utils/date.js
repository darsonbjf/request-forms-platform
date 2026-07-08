export const formatDate = (date, includeTime = false) => {
  if (!date) return 'N/A';

  const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(includeTime && { hour: '2-digit', minute: '2-digit' }),
    timeZone: 'America/Fortaleza',
  };

  return new Intl.DateTimeFormat('pt-BR', options).format(localDate);
};
