# Cartta

Webmail self-hosted para servidores SMTP e IMAP, com calendário, tarefas e produtividade. Node.js 24, Express, ImapFlow, SQLite e interface responsiva.

## Executar localmente

```sh
npm ci
npm start
```

Acesse http://localhost:3077. Informe o e-mail e senha da caixa postal. Para outro provedor, configure MAIL_ALLOWED_HOSTS (lista separada por vírgulas) no ambiente do processo; DEFAULT_IMAP_HOST e DEFAULT_SMTP_HOST podem selecionar os servidores iniciais. O modo local mantém o provedor original como fallback de desenvolvimento. Não são necessárias contas de serviços adicionais.

## Instalação rápida na VPS

Com Docker Engine e Compose v2 já instalados:

~~~bash
git clone https://github.com/devsergiomfr/cartta.git
cd cartta
bash deploy.sh
~~~

O instalador solicita o domínio, servidores IMAP/SMTP e modo de proxy. Usa Caddy para HTTPS automático se 80/443 estiverem livres; no modo proxy, publica somente em 127.0.0.1:3077 e exige configurar seu proxy HTTPS existente. Não altera DNS, firewall ou proxy de outros sistemas. O arquivo .env não é sobrescrito. Para atualizar, execute git pull --ff-only e bash deploy.sh na mesma pasta. O volume de dados é preservado. Para instalação manual, siga abaixo.

## Implantar com HTTPS

1. Instale Docker e Docker Compose.
2. Aponte o DNS do domínio à VPS e verifique as portas 80 e 443.
3. Copie .env.example para .env e preencha CARTTA_DOMAIN e MAIL_ALLOWED_HOSTS com os servidores autorizados. Nunca publique .env.
4. Execute docker compose config --quiet e docker compose up -d --build.
5. Acompanhe docker compose logs -f cartta caddy e teste /api/health e o login real via HTTPS.

O Caddy oferece HTTPS e o Node fica na rede interna. Para usar outro proxy, mantenha a porta Node inacessível publicamente, configure PUBLIC_ORIGIN com a origem HTTPS exata e TRUST_PROXY=1 apenas atrás de um proxy confiável. O Docker limita RAM a 768 MB e rotaciona logs. Ajuste o limite após medir a carga real. Uma única instância é suportada.

## Recursos da versão 1.1

- Pool IMAP: até 12 conexões globais, uma por conta autenticada, expiração ociosa de 90s, fila limitada. SSE sinaliza eventos de alterações das caixas selecionadas; polling continua como fallback.
- Cache de MIME parseado em memória: orçamento de 32 MB estimados, entrada de até 4 MB, TTL de 45s. A cada acesso, valida UIDVALIDITY e consulta metadados atuais. Sem persistir conteúdo das mensagens no cache.
- Central de anexos: streaming IMAP por parte MIME quando a estrutura, UIDVALIDITY e Message-ID estão disponíveis; leitor tradicional, ZIP e prévias ainda podem processar a mensagem inteira. Limite de 35 MB na leitura e 16 MB de anexos no envio direto.
- Pesquisa avançada por remetente, destinatário, assunto, intervalo, tamanho, pasta, não lidas e anexos por nome/tipo. A busca por anexos examina até 500 candidatos recentes por pasta e avisa quando truncada. A pesquisa multipasta e a caixa unificada ordenam apenas os lotes carregados.
- Conversas: agrupamento opcional pelas referências reais das mensagens carregadas (Message-ID, In-Reply-To e Thread-ID, se oferecido); não agrupa apenas pelo assunto.
- Caixa unificada: leitura em texto, estrela, marcação como lida, download e abertura na conta correspondente para responder. A troca de conta recarrega a interface.
- Navegação: paleta Ctrl+Shift+K, pesquisa Ctrl+K, menu de contexto, prévia, arrastar mensagens para pastas e arquivos para composição. Autocompletar com contatos salvos e remetentes carregados. Contadores consultados no servidor para até 30 pastas; fallback para contagens carregadas. Otimização visual com content-visibility, não virtualização completa.
- Agenda, contatos, anexos, tarefas, lembretes, modelos e assinaturas múltiplas. Importação/exportação CSV de contatos salvos e ICS de eventos simples. Eventos recorrentes, TZID e DURATION não são importados. Limite de 100 registros por importação. Calendário independente.
- Rascunhos automáticos a cada 45 segundos enquanto o editor está aberto. Só substitui o rascunho anterior quando a referência é confirmada; desativa autosave se não puder confirmar o UID ou se houver aviso de substituição. Envio normal e rascunhos respeitam o limite de 16 MB.
- Fila de envios: cancelamento antes da execução, agendamento até 7 dias, atraso opcional de 5/10/30s para desfazer. Limite de 2 MB de payload codificado por agendamento. Exige credenciais de uma sessão válida no servidor no horário; sem sessão, marca como perdido. Nunca repete automaticamente um envio incerto. Rascunhos originais são preservados no agendamento.
- Regras de estrela, lida e marcador executadas a cada minuto no servidor enquanto a conta estiver autenticada, inclusive com a aba fechada. Regras não alteram mensagens antigas e não enviam/excluem.
- Lembretes e notificações do navegador: com aplicativo aberto, autorização do navegador e preferência ativada; não são Web Push. PWA com manifesto e service worker sem cache de e-mails; não oferece leitura offline.
- IA opcional (OpenAI, chave informada na ação): resumo, revisão e extração de tarefas. O usuário confere o texto e autoriza cada envio ao provedor. Não envia anexos ou senhas de e-mail. A chave da API não é persistida; podem existir custos da API. Não aplica nem envia respostas automaticamente.

## Segurança, sessões e dados

- TLS verificado, allowlist de servidores, cookies HttpOnly/SameSite=Strict/Secure em produção, validação de origem, limites de login, requisições e concorrência, HTML de e-mail sanitizado e isolado.
- Imagens remotas bloqueadas por padrão em novas instalações. É possível permitir uma mensagem ou habilitar em Aparência. Preferências já configuradas são mantidas. Gravatar é opcional.
- Até oito contas autenticadas por sessão, com isolamento por conta. Sessão expira em até oito horas. Por padrão senhas ficam apenas na memória, e o reinício desconecta as contas.
- Persistência opcional de sessão: gere 32 bytes aleatórios em Base64 (openssl rand -base64 32), configure CARTTA_SESSION_KEY no .env secreto e marque a opção de sessão persistente no login. O banco guarda identificadores de sessão em hash e credenciais cifradas AES-256-GCM. Mantenha a chave fora do banco e do Git; quem possuir a chave e o banco pode decriptar as sessões. O login sem consentimento continua em memória. Rotacionar/remover a chave invalida as sessões persistentes. Após reinício, a sessão é restaurada quando o navegador volta a acessá-la; jobs agendados podem perder o horário se não houver sessão carregada.
- SQLite no volume cartta_data: tools.sqlite, scheduled.sqlite e scheduled.key; sessions.sqlite só quando habilitado. O payload da fila é cifrado, mas sua chave está no volume, portanto proteja todo o volume. Não exponha o volume por HTTP e não o envie ao Git.
- Backup diário consistente de tools.sqlite, com retenção de sete snapshots no próprio volume. Execute npm run backup manualmente. Copie backups para um destino externo seguro; isso não substitui backup completo da VPS. A fila e o cofre de sessões não são incluídos nesse backup automático.
- Não execute docker compose down -v sem intenção de apagar os dados.

## Testes

npm run check, npm test, npm run test:browser (servidor local rodando; npx playwright install chromium). PLAYWRIGHT_CHANNEL=msedge usa o Edge instalado. Os testes de integração e navegador usam provedores/mensagens fictícios, sem envio SMTP real. GitHub Actions verifica sintaxe, testes, auditoria de dependências e build Docker. Valide login, envio, recebimento, regras, certificados, carga e restauração na VPS antes de liberar usuários reais.

## Licenças

Consulte NOTICE.md e LICENSE-OpenBot. O projeto contém trechos derivados do OpenBot sob PolyForm Noncommercial 1.0.0; publicação do código não é autorização para uso empresarial/comercial. É necessário obter autorização aplicável ou substituir os trechos por implementação independente. O Cartta não concede licença de uso comercial desses componentes. A marca Cartta ainda não foi verificada.

## Piloto com colegas: segurança

Antes de publicar, configure CARTTA_ALLOWED_EMAILS no .env (endereços separados por vírgula) ou CARTTA_ALLOWED_DOMAINS (domínios separados por vírgula). Se ambos estiverem vazios, qualquer conta que autentique no servidor de e-mail permitido pode entrar. O instalador novo pergunta a lista de e-mails. Configure o proxy HTTPS para sobrescrever X-Forwarded-For com o IP do cliente imediato, preservar Host, e impedir acesso direto ao backend; confie somente no proxy controlado. Não exponha a porta 3077 na internet. Mantenha CARTTA_SESSION_KEY vazia para o piloto. Os limites fixos em memória são por minuto: IP 600, anônimo 120, conta 240, mutações 90, operações pesadas 60, pesquisa avançada/textual 30; login 20/IP e 6/endereço; envio 12/minuto, 100/hora e 200 destinatários/hora, até 30 por mensagem. Limites retornam HTTP 429, Retry-After. Concorrência e SSE têm limites independentes. Esses controles são de instância única, reiniciam com o processo e não substituem proteção de borda contra DDoS. Preferências de identidade e assinaturas locais não são mantidas em localStorage; assinaturas persistentes podem ser cadastradas na ferramenta Assinaturas. Antes do teste corporativo, obtenha autorização da empresa e resolva licença dos componentes de terceiros.
