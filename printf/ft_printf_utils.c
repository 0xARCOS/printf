
#include "ft_printf.h"

void	ft_bzero(void *d, size_t len)
{
	unsigned char	*ptr;

	ptr = d;
	while (len--)
		*ptr++ = 0;
}

void	*ft_calloc(size_t nmemb, size_t size)
{
	void	*ptr;
	ptr = (void *)malloc(nmemb * size);
	if (!ptr)
		return (NULL);
	ft_bzero(ptr, nmemb * size);
	return (ptr);
}

static int	nb_size(long n)
{
	int	i;

	i = 1;
	if (n < 0)
	{
		i++;
		n = -n;
	}
	while (n >= 10)
	{
		i++;
		n = n / 10;
	}
	return (i);
}

char	*itoa(int n)
{
	int		i;
	int		j;
	long	nb;
	char	*str;

	nb = n;
	i = nb_size(nb);
	str = ft_calloc(i + 1, sizeof(char));
	if (!str)
		return (NULL);
	j = 0;
	if (nb < 0)
	{
		str[0] = '-';
		nb = -nb;
		j = 1;
	}
	i--;
	while (i >= j)
	{
		str[i] = (nb % 10) + '0';
		i--;
		nb = nb / 10;
	}
	return (str);
}
