# Assistente HEAL

Interface React do chatbot de suporte de TI do HEAL. A versão de conversa compacta é usada no Tasy Native; o acesso direto abre a Central Completa, sem seletor de versões.

## Executar e validar

```bash
npm ci
npm run lint
npm test
npm run build
```

`npm run dev` inicia a interface local. Para revisar o visual sem backend, abra a URL de desenvolvimento com `?demo=1`. Esse modo só funciona no servidor de desenvolvimento e identifica as ações como simuladas. Na compilação de produção, falhas de API mostram erro; nenhuma ação recebe confirmação fictícia.

## Tasy Native

O Native abre `botUrl` em um `iframe` quando o painel do assistente é expandido. O Manager usa `https://chatbot.heal.br/?mode=chatbot`, porque o painel do Electron pode ter um referenciador local (`file://`). Requisições vindas de `tasy.heal.br` ou `tasyhml.heal.br` em HTTP/HTTPS também abrem o chatbot. O acesso direto a `https://chatbot.heal.br` abre somente a Central Completa. Não há seletor de versões na tela.

O frontend chama a API no **mesmo domínio do bot**. O backend admite como origens de navegador `http://tasy.heal.br`, `https://tasy.heal.br`, `http://tasyhml.heal.br` e `https://tasyhml.heal.br`. Incorporar a página em `iframe` não exige CORS para as chamadas internas de mesmo domínio. O reset real exige que o próprio bot seja acessado por um proxy HTTPS confiável. Os clientes do Native precisam confiar na CA que emite o certificado de `chatbot.heal.br`; o Native rejeita erros de certificado para esse domínio.

## API usada pela interface

| Rota | Uso |
| --- | --- |
| `GET /api/config` | Disponibilidade do reset |
| `POST /api/chat` | Conversa livre com Qwen |
| `POST /api/tickets` | Abertura de chamado após confirmação |
| `POST /api/reset/validate` | Validação de CPF e nascimento |
| `POST /api/reset/save` | Alteração da senha após confirmação |

CPF, data de nascimento e senha são coletados no fluxo guiado. A senha fica mascarada, não entra no histórico enviado ao Qwen e não é armazenada nos registros da interface. A abertura de chamado só é mostrada como concluída com número confirmado pela API. O reset só é mostrado como concluído quando a API responde `success: true`; a interface não inventa protocolo se o backend não fornecer um.
