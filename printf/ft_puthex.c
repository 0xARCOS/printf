#include "ft_printf.h"

int  ft_puthex(unsigned long long n, char format)
{
  char  *base;
  int   count;

  if (format == 'x')
    base = "0123456789abcdef";
  else
    base = "0123456789ABCDEF";
  count = 0;
  if (n >= 16)
    count += ft_puthex(n / 16, format);
  write(1, &base[n % 16], 1);
  return (count + 1);
}
