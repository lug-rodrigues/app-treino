# Diário de treino

App simples para registrar treinos de musculação e cardio, feito com Expo (React Native).

- Dois usuários (Lucas e Beatriz), trocados com um toque no topo.
- Lucas: divisão ABCD. Beatriz: inferiores e superiores, 2x cada.
- 7 exercícios por treino, cada um com um boneco mostrando o movimento (começo tracejado, fim em traço cheio).
- Anota carga e repetições por série e mostra o que foi feito da última vez.
- Aba Cardio: esteira, bicicleta, caminhada, corrida etc., salva como treino extra.
- Por enquanto os dados ficam salvos só no celular (sem login e sem nuvem).

## Onde mexer

- `src/data.js`: treinos, exercícios, séries e bonecos.
- `src/Figure.js`: desenho dos bonecos.
- `App.js`: telas e salvamento.

## Rodar

```bash
npm install
npx expo start          # abre no Expo Go ou no navegador (tecla w)
```

## Gerar o APK para Android

```bash
npx eas-cli@latest build --platform android --profile preview
```

O link do APK aparece no fim do build e em https://expo.dev.

Os treinos são um ponto de partida com exercícios comuns de academia. Vale ajustar com um professor de educação física.
