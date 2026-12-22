# Política de privacidade do Feedscrubber

Esta é uma tradução da política de privacidade em inglês ([PRIVACY.md](../PRIVACY.md)). Se houver diferenças entre as duas, vale a versão em inglês.

Em vigor desde 2026-12-18.

O Feedscrubber oculta vídeos e músicas de canais de IA no YouTube e no YouTube Music usando uma lista de bloqueio pública hospedada no repositório do GitHub. A extensão usa essa lista de bloqueio apenas para o próprio funcionamento. Ela não envia pesquisas, vídeos, músicas, inscrições etc. ao desenvolvedor nem a terceiros. A única exceção é o compartilhamento opcional dos canais que você adiciona manualmente (desativado por padrão, veja abaixo). As informações ficam no seu dispositivo e são removidas da memória quando não são mais necessárias.

## O que a extensão lê

Ela só lê dados em www.youtube.com, m.youtube.com e music.youtube.com. Nesses sites, lê os dados que o YouTube envia para a página (IDs de vídeos, IDs de canais, nomes de canais e as opções de feedback de cada item) para decidir quais itens ocultar. Ela também lê as inscrições da sua conta do YouTube, para que os canais em que você está inscrito não sejam bloqueados.

Quando a detecção automática de IA está ativada (padrão), ela também lê o título de cada vídeo, Short e música e, no vídeo que você abre, o próprio rótulo de IA do YouTube na seção sobre como o conteúdo foi feito. No seu dispositivo, ela verifica se há o rótulo de IA do YouTube ou sinais claros, como "feito com IA" ou "#aiart" no título, ou "IA" ou "AI" no nome do canal junto com "#ai" ou o nome de uma ferramenta de IA. Nada disso é enviado a lugar algum. Um canal encontrado é ocultado na hora e, se "Bloquear com o Feedscrubber os canais encontrados" estiver ativado (padrão), é salvo como um canal adicionado manualmente. Você pode desativar as duas opções no menu da extensão.

Ela só funciona em janelas privadas (anônimas) se você permitir isso nas configurações de extensões do navegador. Em uma janela privada, ela oculta e pula os mesmos vídeos e músicas, mas nada dessa janela é salvo: nenhum feedback é colocado na fila ou enviado a partir dela, as inscrições lidas ali ficam apenas na memória até a guia ser fechada, e a opção "Bloquear este canal com o Feedscrubber" não aparece. Ela apenas lê os dados que já estão salvos (modo, lista de bloqueio, canais adicionados manualmente e inscrições). A detecção automática de IA também oculta o que encontra ali, mas esses canais ficam apenas na memória daquela guia e nunca são salvos nem compartilhados.

## O que ela armazena e onde

Os dados são armazenados apenas no armazenamento de extensões do seu navegador (no seu dispositivo).
Os dados armazenados são os seguintes:
- o modo selecionado
- a lista de bloqueio baixada
- por conta do YouTube, os IDs dos canais em que você está inscrito e um hash curto do nome de cada canal, sob uma chave de conta que é um hash unidirecional do ID interno da conta do YouTube (o ID em si não é armazenado)
- uma fila de feedbacks pendentes (solicitações "Não tenho interesse" e "Não recomendar o canal")
- seus canais adicionados manualmente: o ID e o nome (ou @nome de usuário) de cada canal que você bloqueou com "Bloquear este canal com o Feedscrubber" no menu do YouTube ou do YouTube Music, quando você o adicionou, se ele está na lista de bloqueio agora e quando foi compartilhado (se você ativou o compartilhamento)
- se você ativou o compartilhamento, o horário da última tentativa de compartilhamento
- as configurações do menu da extensão (feedback, detecção automática de IA, bloqueio do que ela encontra, compartilhamento)
- os canais encontrados pela detecção automática de IA, se "Bloquear com o Feedscrubber os canais encontrados" estiver ativado: o ID e o nome do canal, quando foi encontrado, se está na lista de bloqueio agora e quando foi compartilhado (se você ativou o compartilhamento)
- os IDs dos canais que você removeu dos seus canais bloqueados e quando, para que a detecção automática de IA nunca mais os adicione

## Solicitações de rede
### Lista de bloqueio
Baixada do repositório público do GitHub.

### YouTube (na sua sessão conectada)
Esta extensão lê suas inscrições para garantir que não bloqueie canais em que você está inscrito. No YouTube Music, ela remove as faixas bloqueadas da sua fila de reprodução com a própria solicitação do YouTube para remover da fila. Se você ativar o feedback no menu da extensão (desativado por padrão), ela também envia as próprias solicitações de feedback do YouTube "Não tenho interesse" e "Não recomendar o canal" para os itens bloqueados que oferecem essas opções. Essas solicitações vão apenas para o YouTube e contêm somente o que os botões do próprio YouTube enviam (o vídeo ou o canal e o código de feedback do YouTube correspondente), exatamente como se você mesmo tivesse usado essas opções do menu.

### Compartilhamento de canais adicionados manualmente (opcional, desativado por padrão)
Se você ativar "Compartilhar meus canais bloqueados com o Feedscrubber" no menu da extensão, ela envia ao servidor do Feedscrubber (um Cloudflare Worker) os IDs dos seus novos canais adicionados manualmente que não estão na lista de bloqueio baixada pela extensão: logo depois de você ativar a opção e, em seguida, cerca de uma vez por dia, no máximo uma vez a cada 22 horas e no máximo 1024 por solicitação. Cada ID de canal é enviado até o servidor confirmar que o recebeu, e depois nunca mais. Nada mais é enviado: nem nomes de canais, nem conta, nem inscrições, nem histórico de navegação, nem cookies. Seu navegador adiciona o endereço da extensão à solicitação (no Firefox, ele contém um ID aleatório da sua instalação). O servidor só o usa para verificar se a solicitação vem da extensão e não o armazena. No Firefox, a opção primeiro pede a permissão de dados do Firefox para atividade em sites ("website activity"), que você pode retirar a qualquer momento nas configurações do complemento. Os canais encontrados pela detecção automática de IA e salvos com "Bloquear com o Feedscrubber os canais encontrados" são compartilhados da mesma forma.

Como todo servidor web, o servidor vê seu endereço IP enquanto responde à solicitação. Ele não o armazena. Para limitar spam, ele armazena apenas um hash unidirecional do dia e do seu endereço IP junto com o número de solicitações de hoje. Esse hash não permite identificar você, muda todos os dias e é excluído após 2 dias. Apenas os IDs dos canais são armazenados, sem contagens nem datas. Uma vez por dia, o servidor adiciona os novos IDs de canais (apenas os IDs) a um arquivo em um repositório privado do GitHub que só o desenvolvedor pode ler e, em seguida, os exclui do servidor. Depois, o verificador de canais do desenvolvedor analisa esses canais como qualquer outro canal. Um canal compartilhado só é adicionado à lista de bloqueio pública quando essa verificação conclui que ele é um canal de IA.

Desativar a opção interrompe o compartilhamento na hora. Os IDs de canais que já foram compartilhados não podem ser retirados.

## O que ela não faz

- Não usa ferramentas de análise
- Não tem anúncios
- Não rastreia os usuários
- Não exige a criação de nenhuma conta para funcionar
- Não vende nem compartilha dados (os únicos dados que podem sair do seu dispositivo são os IDs de canais do compartilhamento opcional de canais adicionados manualmente descrito acima)
- Não contém código remoto

Além do compartilhamento opcional de canais adicionados manualmente, nada é enviado ao desenvolvedor nem a terceiros.

## Alterações
2026-11-29 - versão inicial
2026-12-10 - canais adicionados manualmente e seu compartilhamento opcional
2026-12-16 - janelas privadas (nada delas é armazenado), traduções desta política
2026-12-18 - detecção automática de IA no seu dispositivo, os canais que ela encontra são armazenados e podem ser compartilhados como os adicionados manualmente
