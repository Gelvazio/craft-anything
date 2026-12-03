---
name: gerenciador-leads
description: Instala, atualiza e opera o dashboard local "Gerenciador de Leads B2B" (LeadFlow), um CRUD de leads, campanhas, cidades e nichos com SQLite, que roda em http://localhost:8642. Usa quando o usuário pedir para criar, instalar, atualizar, abrir, reiniciar ou usar o gerenciador de leads/ dashboard de prospecção, ou importar leads nele.
example-prompt: Instale a skill "gerenciador-leads" e prepare o dashboard na minha máquina.
---

# Gerenciador de Leads B2B (LeadFlow)

Dashboard local de prospecção: leads, campanhas, cidades/bairros e nichos, com busca,
filtros (cidade, UF, nicho, status), status no funil, links clicáveis por lead
(e-mail, site, LinkedIn, WhatsApp) e exportar/importar JSON. Dados em SQLite.

**Resultado esperado:** o dashboard aberto em http://localhost:8642 com a base carregada,
e o usuário sabendo como reabrir e onde ficam os dados.

## Localização e Código-fonte

- **Pasta local do app:** `C:\fontes\rules-ai\dashboard-leads`
- **Banco de dados SQLite:** `C:\fontes\rules-ai\dashboard-leads\gerenciador.db`
- **Repositório do app:** https://github.com/andrealencarz/openbot-gerenciador-leads
  (arquivos `index.html`, `server.py`, `ensure_server.py`).

## Inicialização e Verificação

1. Confirme se o backend está respondendo: `curl -s -m 2 http://127.0.0.1:8642/api/ping`.
   Se responder `{"ok": true, ...}`, o servidor já está ativo.
2. Para subir o servidor em segundo plano:
   ```powershell
   cd C:\fontes\rules-ai\dashboard-leads
   python ensure_server.py
   ```
3. **Verificar estado:** `curl -s http://127.0.0.1:8642/api/state` e confirme JSON com
   `cidades` (20 cadastradas), `nichos` (5 ou mais), `leads`, `campanhas`.
4. O dashboard roda em: `http://localhost:8642/`

## Importar leads para o dashboard

O servidor tem um endpoint que insere sem duplicar (chave: telefone ou nome+cidade):

```powershell
curl.exe -s -X POST http://127.0.0.1:8642/api/leads/import `
  -H "Content-Type: application/json" `
  -d '{"leads":[{"nome":"Empresa Exemplo","telefone":"11999999999","email":"contato@empresa.com","cidade":"São Paulo","nicho":"Agências de IA / Digital","site":"https://empresa.com","status":"novo","obs":"origem"}]}'
```

Resposta: `{"novos":N,"duplicados":N,"invalidos":N,"cidades_atualizadas":[...],"leads":[...]}`.
Campos extras aceitos pelo banco: `apresentacao` (URL do site, quando `site` guarda o LinkedIn)
e `linkedin` (URL do perfil). Faça backup do `gerenciador.db` antes de importar em lote.

## Como o app funciona (para diagnosticar)

- `server.py`: HTTP em `127.0.0.1:8642`; rotas `/api/state` (GET/POST), `/api/ping`,
  `/api/leads/import`, `/api/campanhas`. O POST de `/api/state` substitui o conjunto de registros enviado.
- `index.html`: interface integrada. Carrega de `/api/state` ao abrir e ao voltar para a aba;
  o `localStorage` é cópia de apoio.
- Os selects são menus próprios (`.cs`): lista compacta presa ao botão.

## Regras de segurança

- Não apague nem sobrescreva `gerenciador.db` sem pedir: é a base de prospecção do usuário.
- Não exponha o servidor em outra interface de rede sem que o usuário peça e entenda o risco
  (escuta só em `127.0.0.1`).
- Os dados contêm contatos comerciais; não os copie para locais públicos.
