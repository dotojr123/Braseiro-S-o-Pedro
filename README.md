# Braseiro São Pedro

Site oficial da churrascaria Braseiro São Pedro, no Centro Histórico de Petrópolis — RJ.

- Cardápio completo com cortes, acompanhamentos, vinhos e drinks
- Degustação interativa: escolha ponto da carne, acompanhamentos e preço ao vivo
- Reserva de mesa com login do Google, Firestore, Google Calendar, Gmail, Contatos e Planilhas
- Hero com vídeo cinematográfico e galeria de ambiente

## Tecnologias

- React 19 + Vite 8
- Tailwind CSS 4
- motion (animações)
- Firebase (Auth, Firestore)
- lucide-react (ícones)

## Rodar em desenvolvimento

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Build de produção

```bash
npm run build
```

Gera a pasta `dist/`, pronta para qualquer host estático.

## Publicar no Vercel

1. Suba este repositório para o GitHub.
2. Vá em [vercel.com/new](https://vercel.com/new) e importe o repositório `braseiro-sao-pedro`.
3. O Vercel detecta automaticamente:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Clique em Deploy.

Não são necessárias variáveis de ambiente.

## Login com Google (após o deploy)

O botão "Entrar com Google" só funciona no domínio publicado se você adicioná-lo ao Firebase:

1. Firebase Console → Authentication → Settings → Authorized domains
2. Adicione o endereço `.vercel.app` que o Vercel gerou (e seu domínio próprio, se tiver)
3. Se der erro de origem, no Google Cloud Console, no projeto `gen-lang-client-0128655138`, vá em Credenciais → ID de cliente OAuth → Origens JavaScript autorizadas e adicione o mesmo endereço

## Estrutura

- `src/components/` — páginas e componentes (Hero, Navbar, Cardápio, Degustação, Concierge, etc.)
- `src/data/menuData.ts` — cardápio, preços, restaurantes, galerias
- `src/services/firebase.ts` — config Firebase e login Google
- `src/services/firestoreService.ts` — reservas e logs no Firestore
- `src/services/workspaceService.ts` — Google Calendar, Gmail, Contatos, Planilhas
- `src/utils/dishStageLogic.ts` — lógica da degustação (pratos, ponto, ingredientes, preço)
- `public/assets/aistudio/` — vídeo cinematográfico da hero

## Testes

```bash
npm test
```

Roda os testes de `dishStageLogic` e `validation`.
