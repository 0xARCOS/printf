/* Lo justo para compilar ft_printf.c sin biblioteca estándar: write() lo pone la página. */
#ifndef SHOWCASE_UNISTD_H
# define SHOWCASE_UNISTD_H
# include <stddef.h>

__attribute__((import_module("env"), import_name("write")))
long	write(int fd, const void *buf, size_t len);

#endif
