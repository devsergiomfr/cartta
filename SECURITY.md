# Segurança

Não publique credenciais, cookies, bancos ou chaves de implantação. Reporte vulnerabilidades em privado ao mantenedor do repositório. Não envie mensagens reais, anexos ou informações de contas em issues públicas. A aplicação deve ser usada atrás de HTTPS, com servidores SMTP/IMAP autorizados e uma instância por implantação. As sessões persistentes são opt-in e dependem de uma chave de implantação protegida. O uso corporativo dos trechos de terceiros requer autorização de licença. Consulte README e NOTICE para detalhes.

Para piloto, use allowlist explícita de e-mails, HTTPS válido, proxy confiável que substitui cabeçalhos de encaminhamento, volume restrito e sessões somente em memória. A suíte security-unit usa IMAP/SMTP simulados e verifica autenticação, isolamento, CSRF, arquivos privados, cookies, limites e redaction. Não é auditoria externa nem garantia de ausência de vulnerabilidades. Valide o domínio, proxy, TLS e firewall na VPS antes de compartilhar.
