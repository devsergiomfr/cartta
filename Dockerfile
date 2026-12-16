FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3077
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --chown=node:node server.js mail-content.cjs email-styles.cjs productivity.cjs mail-runtime.cjs backup.cjs scheduled.cjs assistant.cjs session-vault.cjs security.cjs ./
COPY --chown=node:node public ./public
COPY --chown=node:node NOTICE.md LICENSE-OpenBot ./
RUN mkdir -p /app/data && chown node:node /app/data
ENV CARTTA_DATA_DIR=/app/data
USER node
EXPOSE 3077
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD node -e "const u=new URL(process.env.PUBLIC_ORIGIN);require('node:http').get({hostname:'127.0.0.1',port:3077,path:'/api/health',headers:{host:u.host}},r=>{r.resume();process.exit(r.statusCode===200?0:1)}).on('error',()=>process.exit(1))"
CMD ["node","server.js"]
