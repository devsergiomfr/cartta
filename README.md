# Cartta

Webmail SMTP/IMAP, em HTML, CSS e JavaScript com Express, ImapFlow, Nodemailer e MailParser.

## Execução local

Requer Node.js 24 ou superior.

```powershell
npm ci
npm start
```

Acesse http://localhost:3077. Entre com o endereço completo e a senha da caixa postal. Os servidores padrão são us165-cp.valueserver.com.br, IMAP 993/TLS e SMTP 465/TLS.

## Implantação HTTPS

Pré-requisitos: Docker e Docker Compose, domínio com DNS apontado para a máquina, portas TCP 80 e 443 disponíveis e permissão para usar código de terceiros (ver NOTICE.md).

1. Copie .env.example para .env e configure CARTTA_DOMAIN com o domínio real, sem protocolo ou porta.
2. Ajuste MAIL_ALLOWED_HOSTS se for necessário permitir outros servidores de e-mail confiáveis, separados por vírgula.
3. Execute docker compose config para verificar a configuração.
4. Execute docker compose up -d --build.
5. Acompanhe docker compose logs -f cartta caddy e confirme o certificado e o login real via HTTPS.

O Caddy recebe conexões HTTPS e repassa as solicitações ao Cartta em uma rede interna do Compose; a porta do Node não é publicada. Não exponha o Node diretamente à internet. Se usar outro proxy, configure PUBLIC_ORIGIN com a origem HTTPS exata, preserve o cabeçalho Host e habilite TRUST_PROXY=1 somente atrás de um único proxy confiável que não permita acesso direto ao backend. O modo de produção recusa inicialização sem uma origem HTTPS válida.

## Segurança e dados

- Cookies de sessão HttpOnly, SameSite=Strict e Secure em produção, com duração máxima de oito horas.
- Credenciais mantidas apenas na memória do processo; reinícios e logout encerram sessões. Contatos, modelos e regras ficam no SQLite, sem armazenamento de senhas.
- TLS verificado no SMTP e IMAP; servidores permitidos por lista administrativa. Sem credenciais nos arquivos de configuração.
- Validação de origem, limites de tentativa de login, cabeçalhos de segurança e sanitização de HTML de e-mails.
- Imagens externas habilitadas por padrão; desative em Configurações → Aparência → Imagens para impedir rastreamento por imagens; fotos Gravatar são opcionais e compartilham um hash do endereço com esse serviço.
- Anexos com download e prévias de tipos específicos, limite de 16 MB na composição e 35 MB na leitura.
- Preferências e dimensões de painéis ficam no navegador. A lista é paginada em 50 mensagens por pasta, com rolagem automática e navegação manual. As páginas recentes e corpos de mensagens pequenos ficam temporariamente em memória, sem armazenamento persistente; a pesquisa entre várias pastas utiliza lotes por pasta. A caixa postal permanece no servidor IMAP.
- A implantação fornecida pressupõe uma única instância, pois sessões estão em memória. Não use múltiplas réplicas sem adaptar a gestão de sessões.

## Validação

npm run check verifica a sintaxe; npm test executa os testes unitários. Para os testes de navegador, mantenha o servidor local ativo, execute npx playwright install chromium e npm run test:browser (ou defina PLAYWRIGHT_CHANNEL=msedge para usar o Edge instalado). Os testes de navegador usam dados fictícios e não enviam e-mails. Em produção, confirme IMAP, SMTP, anexos, certificado, isolamento entre contas, carga e recuperação após reinício com contas de teste autorizadas.

Limitações: não há agrupamento de conversas, notificações push ou filtros globais completos de não lidas/anexos. O nome Cartta é provisoriamente escolhido, sem pesquisa de disponibilidade de marca.

## Licenças

Consulte NOTICE.md antes da distribuição ou uso corporativo. Os componentes próprios e os componentes de terceiros têm condições distintas.

O leitor HTML preserva estilos seguros de newsletters, incluindo regras simples de classe, tag e ID; corrige contraste insuficiente e adapta imagens e dimensões. CSS complexo, scripts e conteúdo ativo não são executados. A fidelidade não é necessariamente idêntica à de todos os clientes de e-mail.

## Ferramentas de produtividade

Contatos salvos, modelos e regras são isolados por conta e persistidos em data/tools.sqlite (ou CARTTA_DATA_DIR). O Compose monta o volume cartta_data em /app/data; preserve e faça backup desse volume. Não contém senhas. A central de anexos e os contatos automáticos examinam a pasta escolhida em lotes de 50 mensagens, com busca sobre resultados carregados. As regras são verificadas quando o Cartta está aberto em uma aba ativa, com sessão válida, a cada minuto; aplicam estrela, lida ou marcador às novas mensagens da caixa de entrada após a criação/edição. Não executam envio nem exclusão. Não há execução contínua das regras com o aplicativo fechado.

## Agenda, tarefas, lembretes e contas

Calendário mensal, tarefas com prioridade e prazo, e lembretes com opção de adiar e-mail são armazenados no mesmo SQLite e isolados por conta. O menu da mensagem permite criar tarefa ou lembrete com referência à mensagem original. O adiamento é local ao Cartta: oculta o e-mail nas listas enquanto o prazo não vence, sem movê-lo ou excluí-lo do IMAP. Lembretes são verificados com a sessão ativa e exibidos no aplicativo; não são notificações push nem funcionam com o aplicativo fechado. O calendário é independente e não sincroniza com Google Calendar/Outlook.

É possível manter até oito contas autenticadas na mesma sessão do navegador, alternar pelo menu da conta e desconectar individualmente. Cada requisição do frontend informa a conta selecionada, e o backend verifica se ela pertence à sessão. As senhas continuam somente em memória; o grupo expira após oito horas a partir do login inicial, e reiniciar o processo desconecta as contas. As ferramentas, assinatura local e marcadores locais são separados por conta. O Cartta não possui caixa unificada; a troca de conta recarrega a interface. Regras continuam sendo executadas para a conta ativa enquanto a página está aberta.
