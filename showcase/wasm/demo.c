/* Llama a ft_printf desde la página. El archivo original se compila sin tocarlo. */

#include "../../printf/ft_printf.h"

static char	g_text[256];

__attribute__((export_name("text")))
char	*text(void)
{
	return (g_text);
}

__attribute__((export_name("greet")))
int	greet(int n, int mode)
{
	if (mode == 1)
		return (ft_printf("Hola\n%s,\nte debo\n%x\nbesos.", g_text, n));
	if (mode == 2)
		return (ft_printf("Hola\n%s,\nte debo\n%X\nbesos.", g_text, n));
	return (ft_printf("Hola\n%s,\nte debo\n%d\nbesos.", g_text, n));
}
