# OnibusRota Escolar

Protótipo independente em HTML, CSS e JavaScript puro, baseado no projeto SchoolTrack enviado.

## Como executar
1. Extraia a pasta.
2. Abra `index.html` no navegador. Para testar geolocalização, prefira executar em `localhost` ou publicar em HTTPS.
3. O mapa usa Leaflet e OpenStreetMap, portanto precisa de internet.

## Funcionalidades do protótipo
- Consulta das linhas ST-01, ST-02 e ST-03 e respectivos horários demonstrativos.
- Mapa com pontos e traçado das rotas.
- Painel demonstrativo para motorista com acesso ao GPS local do navegador.
- Visão geral de gestão.
- Layout responsivo para celular e computador.

## Limitações importantes
Os dados, horários e posições iniciais são demonstrativos e precisam ser validados em campo. O GPS do painel do motorista é lido apenas no dispositivo atual; não há backend, banco de dados, autenticação ou transmissão em tempo real. Para operação real, implemente API segura, banco de dados, autenticação por perfil e envio periódico de GPS, além de políticas de privacidade e proteção de dados de menores.
