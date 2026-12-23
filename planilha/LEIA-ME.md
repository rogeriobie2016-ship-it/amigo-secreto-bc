# Ligar o Amigo Secreto da Brazil Conference

Leva uns 10 minutos, no computador, uma vez só. Entre antes na sua conta pessoal do Google: é dela que os e-mails vão sair.

## Parte 1: a planilha
1. Abra [sheets.new](https://sheets.new) e dê o nome "Amigo Secreto BC". Não compartilhe com ninguém: ela guarda nome e e-mail das pessoas.
2. Menu **Extensões > Apps Script**. Apague o que estiver lá, cole o arquivo `Codigo.gs` inteiro e salve. Volte para a planilha e recarregue a página. Vai aparecer o menu **Amigo Secreto**. Clique em **1. Preparar a planilha**.
   - Na primeira vez, o Google pede autorização e avisa que o app não foi verificado. É normal: o app é seu. Clique em **Avançado > Acessar o projeto** e permita. Depois clique em **1. Preparar a planilha** de novo.
3. De volta ao Apps Script: **Implantar > Nova implantação**, engrenagem, **App da Web**. Em "Executar como", escolha **Eu**. Em "Quem pode acessar", escolha **Qualquer pessoa**. Clique em **Implantar** e copie o endereço que termina em `/exec`.
4. No menu da planilha, **5. Mandar um e-mail de teste para mim**, para ver como ele chega.

## Parte 2: o endereço do site
1. Crie o repositório [neste link](https://github.com/new?name=amigo-secreto-bc&visibility=public&description=Amigo+Secreto+da+Brazil+Conference), marcado como **Public**, com a opção **Add README** ligada.
2. No repositório, **Settings > Pages**. Em "Branch", escolha **main** e **/ (root)**, e salve.

Depois é só mandar o endereço `/exec` no projeto. Com ele, o jogo entra no ar:
- https://rogeriobie2016-ship-it.github.io/amigo-secreto-bc/organizadores/

## No dia a dia, pelo menu Amigo Secreto
- **2. Ver como está**: quantos cadastros, presentes e e-mails na fila.
- **3. Sortear quem ainda não tem par**: quando o cadastro terminar. Quem já tem par não muda.
  - Quem se cadastrar depois fica esperando: clique de novo e os atrasados formam outra roda. Com três ou mais, cada um manda e recebe 2.
- **4. Ver quem ainda não escolheu**: para cobrar no grupo.
- **6. Entregar os presentes agora** ou **Ligar a entrega automática no dia**: manda o e-mail "chegou presente para você". No dia, sai um e-mail por pessoa, mesmo com dois presentes.

## Bom saber
- Um Gmail comum manda até 100 e-mails por dia. Cadastro e sorteio não gastam e-mail. Se passar de 100 pessoas, a entrega automática continua no dia seguinte. No site, todo mundo já pode abrir na hora marcada.
- Aba **Ajustes**: data de chegada, quantos presentes cada pessoa manda, e cadastro aberto ou fechado.
- Os presentes abrem em 25/12 às 8h de Boston.
- O link antigo da gravação leva para o mesmo jogo, e o link pessoal de quem se cadastrou por ele continua valendo.
- Mudou o `Codigo.gs`? **Implantar > Gerenciar implantações > lápis > Nova versão**. Assim o endereço continua o mesmo.
