# Implantação do Zelkin Pet no Vultr

Este arquivo acompanha o clone do projeto. Ele guarda o ponto em que a publicação parou e as regras para não afetar os outros sistemas que já estão em produção no mesmo servidor.

Não coloque senha, chave privada, chave secreta do Supabase nem arquivos `.env-dev`, `.env-homolog` ou `.env-prod` neste repositório.

## Situação atual

- Código no GitHub: `https://github.com/allantomazela/zelkin-pet`
- Branch: `main`
- App: React + Vite, publicado como site estático
- Backend: Supabase do projeto `zelkin-pet`
- Servidor: Vultr, Ubuntu, IP `149.28.50.209`, usuário `root`
- Acesso: SSH pelo MobaXterm
- Domínio: `zelkinpet.com.br` e `www.zelkinpet.com.br`
- DNS: Cloudflare, com proxy laranja
- SSL do Cloudflare: modo Completo
- Registro.br: nameservers já trocados para o Cloudflare
- DNS ainda precisava propagar na última conferência
- Nada do Zelkin Pet foi publicado no servidor ainda

## Regras obrigatórias no servidor

O Vultr já tem outros projetos em produção.

- Não alterar pastas, sites, portas ou certificados dos outros sistemas
- Não mudar a configuração padrão do Nginx
- Não reiniciar o servidor
- Não alterar firewall sem antes ver o que já está liberado
- Publicar somente em `/var/www/zelkinpet`
- Criar um arquivo Nginx só para `zelkinpet.com.br`
- Rodar `nginx -t` antes de qualquer reload
- Se o teste falhar, não recarregar o Nginx

## O que já foi feito

1. O app foi ligado ao Supabase
2. O código foi enviado ao GitHub
3. O domínio foi adicionado no Cloudflare
4. Foram criados os registros:
   - `A` `@` → `149.28.50.209` com proxy
   - `A` `www` → `149.28.50.209` com proxy
5. O SSL do Cloudflare ficou em Completo
6. Os nameservers do Registro.br foram trocados para o Cloudflare

No Vultr não se coloca DNS do Cloudflare. No Vultr fica só o servidor e o IP.

## Próximos passos no outro computador

1. Clonar o repositório
2. Conferir se o DNS já aponta para o Cloudflare
3. Entrar no servidor por SSH
4. Fazer inventário só de leitura: sites, Nginx/Apache/Caddy, portas e pastas
5. Criar somente `/var/www/zelkinpet`
6. Gerar o site com `pnpm install` e `pnpm build`
7. No servidor, o build de produção lê `.env-prod`
8. Publicar os arquivos gerados na pasta isolada
9. Criar o Nginx só desse domínio
10. Testar `nginx -t` e só então recarregar
11. Ativar HTTPS
12. No Supabase, incluir `https://zelkinpet.com.br` nos endereços de retorno do login
13. Abrir o site e conferir se os outros sistemas continuam no ar

## Variáveis de produção

No outro computador ou no servidor, criar `.env-prod` com:

```env
VITE_APP_ENV=prod
VITE_SUPABASE_URL=https://wsebdvctysxbivjfiurc.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_ANON_KEY=
```

Preencher as chaves públicas no próprio arquivo. Não enviar esse arquivo ao GitHub.

## Acesso SSH no outro computador

A chave usada no primeiro computador não vai no clone.

Se o outro computador já entra no servidor pelo MobaXterm, esse acesso basta.

Se o chat do outro computador precisar entrar sozinho:

1. Criar uma chave nova nesse computador
2. Autorizar só a chave pública no servidor
3. Nunca enviar a chave privada nem a senha no chat

## Conferência de DNS

O domínio só está pronto quando:

- os nameservers forem os do Cloudflare
- `zelkinpet.com.br` e `www.zelkinpet.com.br` responderem pelo Cloudflare
- o painel do Cloudflare mostrar o domínio como ativo
