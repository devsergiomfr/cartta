<div align="center">

<img src="docs/images/logo.webp" alt="Símbolo do Cartta" width="100" />

# Cartta

**Seu e-mail, suas contas e sua rotina em um só lugar.**

Webmail self-hosted com interface moderna, suporte a IMAP e SMTP e ferramentas de produtividade integradas.

[Instalação](#instalação) · [Recursos](#recursos) · [Galeria](#galeria) · [Documentação](docs/guia.md) · [Segurança](SECURITY.md)

[![CI](https://github.com/devsergiomfr/cartta/actions/workflows/ci.yml/badge.svg)](https://github.com/devsergiomfr/cartta/actions/workflows/ci.yml)
![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)

</div>

![Caixa de entrada e conversas agrupadas no Cartta](docs/images/inbox.png)

*Capturas da interface real com contas, mensagens e compromissos fictícios. Nenhuma caixa postal pessoal foi utilizada.*

## Por que Cartta?

O Cartta é um cliente de e-mail para quem prefere hospedar a própria interface e continuar usando o servidor de correio existente. Não é necessário migrar as caixas postais: as mensagens são consultadas via IMAP e enviadas via SMTP. Contatos, tarefas, compromissos e regras ficam no SQLite local.

## Recursos

| E-mail | Produtividade |
| --- | --- |
| Múltiplas contas e caixa unificada | Calendário mensal |
| Conversas agrupadas nos resultados carregados | Tarefas vinculadas a mensagens |
| Busca avançada e filtros | Lembretes e adiamento de e-mails |
| Pastas, marcadores e estrelas | Contatos e importação/exportação |
| Rascunhos automáticos e assinaturas | Modelos de resposta e regras automáticas |
| Central de anexos | Envios agendados e cancelamento |
| Desfazer envio com atraso opcional | Assistente de IA opcional |

A interface oferece temas claro e escuro, painéis redimensionáveis, menus translúcidos, atalhos de teclado e instalação como PWA em navegadores compatíveis.

## Galeria

### Caixa unificada

Reúna as caixas de entrada das contas conectadas, sem precisar alternar entre elas para consultar as mensagens.

![Caixa unificada com contas fictícias](docs/images/unified.png)

### Calendário

Organize compromissos, horários e locais no calendário integrado.

![Calendário do Cartta com eventos fictícios](docs/images/calendar.png)

<table>
  <tr>
    <th width="50%">Tarefas</th>
    <th width="50%">Envios agendados</th>
  </tr>
  <tr>
    <td><a href="docs/images/tasks.png"><img src="docs/images/tasks.png" alt="Tarefas com prazos e prioridades" width="100%" /></a></td>
    <td><a href="docs/images/scheduled.png"><img src="docs/images/scheduled.png" alt="Fila de envios agendados" width="100%" /></a></td>
  </tr>
  <tr>
    <td>Transforme mensagens em pendências, com prioridade e prazo.</td>
    <td>Programe o envio e acompanhe o histórico enquanto houver sessão válida.</td>
  </tr>
</table>

## Instalação

### Docker (recomendado)

Requisitos: Linux, Docker Engine, Docker Compose v2 e um endereço DNS com HTTPS configurável.

```bash
git clone https://github.com/devsergiomfr/cartta.git
cd cartta
bash deploy.sh
```

O instalador solicita o domínio, servidores IMAP/SMTP, endereços autorizados e modo de proxy. Escolha Caddy para HTTPS automático, caso as portas 80/443 estejam livres, ou o modo de proxy existente para integrar a uma infraestrutura já configurada.

O endereço precisa resolver para sua VPS. Para testes, pode ser usado um serviço de DNS baseado em IP, como sslip.io, desde que o proxy e o certificado HTTPS funcionem corretamente.

> Antes de disponibilizar a instância, revise a lista de e-mails autorizados, a configuração do proxy e as condições de licença abaixo. Não exponha diretamente a porta 3077 à internet.

### Desenvolvimento local

Requisitos: Node.js 24 e npm.

```bash
npm ci
npm start
```

Abra [http://localhost:3077](http://localhost:3077). Configure os servidores autorizados pelo ambiente `MAIL_ALLOWED_HOSTS`; consulte [.env.example](.env.example) e o [guia detalhado](docs/guia.md).

### Atualizar uma instalação

```bash
cd cartta
git pull --ff-only
bash deploy.sh
```

O instalador preserva o arquivo `.env` e os volumes existentes. Não use `docker compose down -v` se quiser manter os dados.

## Arquitetura

```mermaid
flowchart LR
    B[Navegador] -->|HTTPS| P[Caddy ou proxy existente]
    P --> A[Cartta / Node.js]
    A -->|IMAP| M[Servidor de correio]
    A -->|SMTP| M
    A --> D[(SQLite)]
```

O Cartta usa Express, ImapFlow, Nodemailer e SQLite. O backend mantém um pool de conexões IMAP, cache limitado em memória e uma fila de operações. Não exige Redis, PostgreSQL ou serviços pagos adicionais. A integração opcional de IA utiliza API externa e pode gerar custos.

## Privacidade e segurança

- Isolamento de dados por conta e autenticação no servidor de e-mail.
- Limites de requisições por IP e conta, proteção contra tentativas repetidas de login e limites de envio.
- Cookies de sessão protegidos, validação de origem e HTML de mensagens sanitizado.
- Bloqueio inicial de imagens remotas para novos usuários.
- Senhas somente em memória por padrão; persistência criptografada opcional.
- Restrição de acesso por endereços ou domínios autorizados.

Essas medidas foram testadas com provedores simulados. Não constituem auditoria independente nem garantia de segurança absoluta. Antes de uso real, valide HTTPS, firewall, proxy e permissões. Consulte [SECURITY.md](SECURITY.md) e o [guia de implantação](docs/guia.md).

## Limitações atuais

- Os envios agendados dependem de uma sessão autenticada válida no horário programado.
- A caixa unificada e o agrupamento de conversas abrangem lotes carregados, não todo o histórico.
- O calendário é local; não sincroniza com Google Calendar ou Outlook.
- Notificações e lembretes no navegador exigem o aplicativo aberto; não são Web Push.
- A PWA não oferece leitura de mensagens offline.

## Desenvolvimento e testes

```bash
npm run check
npm test
npx playwright install chromium
npm run test:browser
```

Os testes de navegador precisam do servidor local em execução. O CI verifica código, testes, dependências e build Docker. Os testes usam dados simulados e não enviam e-mails reais.

## Documentação

- [Guia completo: instalação, configuração, recursos e limites](docs/guia.md)
- [Variáveis de ambiente](.env.example)
- [Política e recomendações de segurança](SECURITY.md)
- [Avisos de terceiros](NOTICE.md)

## Licença

O código está disponível para consulta. O Cartta contém trechos derivados do OpenBot sob [PolyForm Noncommercial 1.0.0](LICENSE-OpenBot). A publicação do repositório não implica autorização de uso comercial ou empresarial desses componentes; é necessário obter autorização aplicável ou substituí-los por implementação independente. Consulte [NOTICE.md](NOTICE.md).

---

<div align="center">
  Cartta · Webmail self-hosted
</div>
