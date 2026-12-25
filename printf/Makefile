NAME	= libftprintf.a
CC		= cc
CFLAGS	= -Wall -Wextra -Werror
SRCS	= ft_printf.c ft_printf_utils.c ft_puthex.c
OBJS	= $(SRCS:.c=.o)

all: $(NAME)

$(NAME): $(OBJS)
	ar rcs $(NAME) $(OBJS)

%.o: %.c ft_printf.h
	$(CC) $(CFLAGS) -c $< -o $@

demo: $(NAME)
	$(CC) $(CFLAGS) main.c $(NAME) -o ft_printf

test: $(NAME)
	$(CC) tester.c $(NAME) -o tester
	./tester

clean:
	rm -f $(OBJS)

fclean: clean
	rm -f $(NAME) ft_printf tester

re: fclean all

.PHONY: all demo test clean fclean re
