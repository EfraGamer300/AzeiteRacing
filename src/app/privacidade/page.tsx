import type { Metadata } from "next";
import LegalDocument, { type LegalSection } from "@/components/LegalDocument";
import {
  LegalCallout,
  LegalHighlights,
  LegalLink,
  LegalList,
  LegalP,
  LegalTable,
} from "@/components/LegalContent";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de Privacidade — AzeiteRacing",
  description:
    "Saiba quais dados o AzeiteRacing coleta, como utilizamos, com quem compartilhamos e como exercer seus direitos pela LGPD.",
};

const sections: LegalSection[] = [
  {
    id: "controlador",
    title: "Quem somos e o que esta política cobre",
    content: (
      <>
        <LegalP>
          O <strong>AzeiteRacing</strong> é uma plataforma de simulador e gestão de corridas. Para fins desta
          Política de Privacidade, o AzeiteRacing atua como <strong>controlador</strong> dos dados pessoais tratados
          no site, no hub, nas áreas de conta, nos saves e nas ligas.
        </LegalP>
        <LegalP>
          Esta política explica quais dados coletamos, para quais finalidades, com base em quais fundamentos legais,
          por quanto tempo armazenamos, com quem compartilhamos e como você pode exercer seus direitos previstos na
          Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).
        </LegalP>
        <LegalP>
          Ela se aplica aos serviços controlados pelo AzeiteRacing e não cobre sites, aplicativos ou serviços de
          terceiros que possam ser acessados por links externos.
        </LegalP>
        <LegalCallout title="Canal de privacidade">
          <p>
            Para dúvidas ou solicitações relacionadas a dados pessoais, entre em contato pelo e-mail{" "}
            <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink>.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "dados-coletados",
    title: "Quais dados coletamos",
    subtitle: "Coletamos apenas o necessário para operar a plataforma e melhorar sua experiência.",
    content: (
      <>
        <LegalP>
          Dependendo de como você usa o AzeiteRacing, podemos tratar as seguintes categorias de dados:
        </LegalP>
        <LegalTable
          columns={["Categoria", "Exemplos de dados", "Origem"]}
          rows={[
            [
              "Identificação",
              "Nome e endereço de e-mail.",
              "Fornecidos por você no cadastro.",
            ],
            [
              "Autenticação e conta",
              "Hash da senha, data de criação da conta e papel da conta (usuário ou administrador).",
              "Fornecidos por você e gerados pelo sistema.",
            ],
            [
              "Sessão e segurança",
              "Token de sessão armazenado de forma criptografada (hash SHA-256), data de expiração, cookie de sessão e registros de acesso.",
              "Gerados automaticamente pelo sistema.",
            ],
            [
              "Uso e navegação",
              "Data e hora de acesso, endereço IP, navegador, dispositivo, páginas e requisições realizadas, conforme registros técnicos da hospedagem.",
              "Coletados automaticamente pela infraestrutura.",
            ],
            [
              "Preferências",
              "Tema claro/escuro e escolha de consentimento de cookies.",
              "Armazenados no seu navegador.",
            ],
            [
              "Jogo e saves",
              "Dados de saves, equipes, pilotos, calendário, resultados, ligas e rankings, atuais e futuros.",
              "Gerados pelo uso da plataforma.",
            ],
            [
              "Comunicação",
              "Mensagens e solicitações enviadas aos nossos canais de atendimento.",
              "Fornecidos por você.",
            ],
          ]}
        />
        <LegalP>
          <strong>Não armazenamos sua senha em texto puro.</strong> As senhas são protegidas com hash Argon2id (e
          hashes legados em scrypt são atualizados automaticamente no login). Você não é obrigado a fornecer dados
          além dos necessários para criar e usar sua conta, mas sem eles alguns recursos podem ficar indisponíveis.
        </LegalP>
      </>
    ),
  },
  {
    id: "finalidades",
    title: "Finalidades e bases legais",
    content: (
      <>
        <LegalP>
          Tratamos dados pessoais apenas para finalidades legítimas, específicas e informadas, sempre com base legal
          adequada prevista na LGPD:
        </LegalP>
        <LegalTable
          minWidth="720px"
          columns={["Finalidade", "Dados envolvidos", "Base legal"]}
          rows={[
            [
              "Criar e manter sua conta, autenticar acessos e operar saves e ligas",
              "Identificação, autenticação, sessão e dados de jogo.",
              "Execução de contrato ou de procedimentos preliminares (art. 7º, V).",
            ],
            [
              "Prestar suporte e responder solicitações",
              "Identificação, comunicação e dados necessários ao atendimento.",
              "Execução de contrato e legítimo interesse (art. 7º, V e IX).",
            ],
            [
              "Garantir segurança, prevenir fraude, abuso e acessos indevidos",
              "Sessão, registros de acesso, conta e dados técnicos.",
              "Legítimo interesse (art. 7º, IX) e obrigação legal, quando aplicável.",
            ],
            [
              "Manter registros de acesso e cumprir obrigações legais",
              "Registros técnicos de acesso e uso.",
              "Cumprimento de obrigação legal ou regulatória (art. 7º, II).",
            ],
            [
              "Enviar avisos importantes sobre a conta, segurança e mudanças relevantes",
              "E-mail e dados de contato.",
              "Execução de contrato e legítimo interesse (art. 7º, V e IX).",
            ],
            [
              "Usar cookies opcionais, analytics ou ferramentas de melhoria",
              "Preferências e dados de navegação, quando aplicável.",
              "Consentimento (art. 7º, I e art. 8º), quando exigido.",
            ],
            [
              "Exercer direitos e defender o AzeiteRacing em processos",
              "Dados necessários à comprovação e defesa.",
              "Exercício regular de direitos (art. 7º, VI e X).",
            ],
          ]}
        />
        <LegalCallout tone="neutral" title="Comunicações de marketing">
          <p>
            Hoje o AzeiteRacing não envia comunicações de marketing nem utiliza analytics ou publicidade. Caso isso
            mude, enviaremos apenas comunicações permitidas pela lei e, quando o consentimento for necessário, você
            poderá aceitar, recusar ou cancelar a qualquer momento.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies e armazenamento local",
    content: (
      <>
        <LegalP>
          Utilizamos cookies e tecnologias semelhantes para manter sua sessão autenticada, lembrar preferências e
          registrar sua escolha sobre cookies. Hoje, os únicos cookies utilizados são essenciais ou de preferência:
        </LegalP>
        <LegalTable
          columns={["Nome", "Tipo", "Finalidade", "Duração"]}
          rows={[
            [
              "ar_session",
              "Essencial",
              "Manter sua sessão de login ativa com segurança (httpOnly, SameSite=Lax e Secure em produção).",
              "30 dias ou até o logout.",
            ],
            [
              "ar_cookie_consent",
              "Preferência",
              "Registrar se você aceitou ou recusou os cookies opcionais.",
              "1 ano.",
            ],
          ]}
        />
        <LegalP>
          Também usamos o armazenamento local do navegador (<strong>localStorage</strong>) para guardar o tema
          escolhido e sua preferência de cookies. O localStorage não é enviado automaticamente ao servidor em cada
          requisição, mas é tratado como tecnologia semelhante a cookies para fins de transparência.
        </LegalP>
        <LegalP>
          Detalhes completos, incluindo como gerenciar ou revisar suas preferências, estão na{" "}
          <LegalLink href="/cookies">Política de Cookies</LegalLink>.
        </LegalP>
      </>
    ),
  },
  {
    id: "compartilhamento",
    title: "Compartilhamento com terceiros",
    content: (
      <>
        <LegalP>
          <strong>Não vendemos nem alugamos seus dados pessoais.</strong> Podemos compartilhar dados apenas na medida
          necessária com prestadores de serviços que nos ajudam a operar a plataforma:
        </LegalP>
        <LegalList
          items={[
            <>
              <strong>Hospedagem e infraestrutura:</strong> atualmente utilizamos a Vercel para hospedar e entregar o
              site, com registro de logs técnicos de acesso e segurança.
            </>,
            <>
              <strong>Banco de dados:</strong> o provedor de banco de dados PostgreSQL contratado para armazenar as
              informações necessárias ao funcionamento do serviço.
            </>,
            <>
              <strong>Comunicação e suporte:</strong> provedores de e-mail ou ferramentas de atendimento, caso sejam
              utilizados para responder suas solicitações.
            </>,
            <>
              <strong>Segurança e prevenção a fraude:</strong> ferramentas estritamente necessárias para proteger a
              plataforma, quando aplicáveis.
            </>,
            <>
              <strong>Autoridades públicas e ordem legal:</strong> quando houver obrigação legal, ordem judicial ou
              requisição de autoridade competente.
            </>,
            <>
              <strong>Operações societárias:</strong> em caso de reorganização, fusão ou aquisição, com manutenção
              das proteções previstas nesta política.
            </>,
          ]}
        />
        <LegalP>
          Esses terceiros atuam como operadores ou subprocessadores, seguindo nossas instruções e obrigações
          contratuais de confidencialidade e segurança, e só podem usar os dados para as finalidades autorizadas.
        </LegalP>
      </>
    ),
  },
  {
    id: "transferencia",
    title: "Transferência internacional de dados",
    content: (
      <>
        <LegalP>
          Alguns provedores de infraestrutura, como hospedagem e banco de dados, podem processar ou armazenar dados em
          servidores localizados fora do Brasil, inclusive nos Estados Unidos da América.
        </LegalP>
        <LegalP>
          Quando houver transferência internacional de dados pessoais, adotamos medidas e salvaguardas compatíveis
          com os arts. 33 a 36 da LGPD, como cláusulas contratuais padrão, avaliação de fornecedores e garantias de
          segurança e confidencialidade. Você pode solicitar mais informações sobre as transferências aplicáveis pelo
          canal de privacidade.
        </LegalP>
      </>
    ),
  },
  {
    id: "retencao",
    title: "Por quanto tempo guardamos os dados",
    content: (
      <>
        <LegalP>
          Mantemos os dados pelo tempo necessário para cumprir as finalidades informadas e as obrigações legais
          aplicáveis. Depois disso, eles são excluídos ou anonimizados de forma segura.
        </LegalP>
        <LegalTable
          minWidth="640px"
          columns={["Dados", "Prazo de retenção"]}
          rows={[
            [
              "Dados da conta e saves",
              "Enquanto a conta estiver ativa e, após o encerramento, pelo prazo necessário para cumprir obrigações legais, resolver disputas e prevenir fraudes, após o que serão excluídos ou anonimizados.",
            ],
            [
              "Sessões de login",
              "Até 30 dias ou até o logout, podendo ser removidas antes por expiração ou revogação de segurança.",
            ],
            [
              "Registros de acesso e logs técnicos",
              "Pelo prazo necessário à segurança e pelo período exigido pela legislação aplicável, incluindo obrigações do Marco Civil da Internet quando cabíveis.",
            ],
            [
              "Preferências no navegador",
              "Até você limpar os dados do navegador. O registro de consentimento de cookies dura até 1 ano no cookie e no localStorage.",
            ],
            [
              "Mensagens de suporte",
              "Pelo tempo necessário ao atendimento e ao cumprimento de obrigações legais ou exercício regular de direitos.",
            ],
            [
              "Backups",
              "Por período limitado conforme a rotina de backup e segurança, com posterior exclusão ou anonimização.",
            ],
          ]}
        />
      </>
    ),
  },
  {
    id: "direitos",
    title: "Seus direitos como titular",
    subtitle: "A LGPD garante a você controle sobre seus dados pessoais.",
    content: (
      <>
        <LegalP>
          Você pode exercer os direitos previstos no art. 18 da LGPD, entre eles:
        </LegalP>
        <LegalList
          items={[
            "Confirmação da existência de tratamento e acesso aos seus dados.",
            "Correção de dados incompletos, inexatos ou desatualizados.",
            "Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.",
            "Portabilidade dos dados a outro fornecedor, nos termos da regulamentação aplicável.",
            "Eliminação de dados tratados com base no consentimento, observadas as obrigações legais de conservação.",
            "Informação sobre entidades com as quais compartilhamos dados.",
            "Informação sobre a possibilidade de não fornecer consentimento e as consequências da negativa.",
            "Revogação do consentimento a qualquer momento, quando o tratamento se basear nele.",
            "Oposição a tratamentos realizados sem o seu consentimento, quando houver desrespeito à lei.",
            "Petição relativa aos seus dados perante a Autoridade Nacional de Proteção de Dados (ANPD).",
          ]}
        />
        <LegalCallout title="Como solicitar">
          <p>
            Envie sua solicitação para{" "}
            <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink> informando seu nome,
            e-mail cadastrado e o direito que deseja exercer. Para proteger sua conta, podemos pedir informações
            adicionais para confirmar sua identidade antes de atender ao pedido.
          </p>
          <p>
            As solicitações são gratuitas e serão respondidas nos prazos legais aplicáveis. Você também pode
            apresentar reclamação à{" "}
            <LegalLink href="https://www.gov.br/anpd/pt-br" external>
              Autoridade Nacional de Proteção de Dados (ANPD)
            </LegalLink>
            .
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "seguranca",
    title: "Segurança da informação",
    content: (
      <>
        <LegalP>
          Adotamos medidas técnicas e administrativas razoáveis para proteger seus dados contra acessos não
          autorizados, perda, alteração, destruição ou vazamento. Entre as medidas atuais estão:
        </LegalP>
        <LegalList
          items={[
            "Hash de senhas com Argon2id e parâmetros alinhados às recomendações atuais da OWASP, com atualização automática de hashes legados.",
            "Tokens de sessão aleatórios armazenados apenas como hash SHA-256 no banco de dados.",
            "Cookie de sessão httpOnly, SameSite=Lax e Secure em produção.",
            "Acesso administrativo restrito por autenticação e papel de usuário.",
            "Controle de acesso ao banco de dados e uso de conexão segura com a infraestrutura.",
          ]}
        />
        <LegalP>
          Apesar de nossos esforços, nenhum sistema é absolutamente seguro. Você também deve proteger suas
          credenciais, usar uma senha forte e manter seus dispositivos atualizados. Se identificarmos um incidente
          relevante, comunicaremos os titulares e as autoridades conforme exigido pela LGPD.
        </LegalP>
      </>
    ),
  },
  {
    id: "menores",
    title: "Crianças e adolescentes",
    content: (
      <>
        <LegalP>
          A plataforma não é destinada a crianças menores de 13 anos. Usuários entre 13 e 18 anos devem utilizar o
          serviço com ciência e autorização de pai, mãe ou responsável legal.
        </LegalP>
        <LegalP>
          O tratamento de dados de crianças e adolescentes observa o melhor interesse do menor e as regras do art.
          14 da LGPD. Caso identifiquemos dados de menor de 13 anos sem base legal adequada, a conta poderá ser
          encerrada e os dados eliminados.
        </LegalP>
        <LegalP>
          Pais, mães ou responsáveis legais podem solicitar informações ou exclusão de dados pelo canal de
          privacidade.
        </LegalP>
      </>
    ),
  },
  {
    id: "alteracoes",
    title: "Alterações desta Política",
    content: (
      <>
        <LegalP>
          Podemos atualizar esta Política de Privacidade para refletir mudanças na plataforma, em fornecedores, na
          legislação ou em nossas práticas de segurança. A versão vigente será sempre publicada nesta página, com
          data de atualização e número de versão.
        </LegalP>
        <LegalP>
          Mudanças relevantes serão comunicadas por aviso na plataforma, no hub ou por e-mail quando cabível. O uso
          continuado do serviço após a atualização indica que você está ciente da nova versão.
        </LegalP>
      </>
    ),
  },
  {
    id: "contato",
    title: "Contato e encarregado de dados",
    content: (
      <>
        <LegalP>
          Para exercer seus direitos, tirar dúvidas ou enviar solicitações relacionadas à privacidade, fale com o
          nosso canal de privacidade e encarregado de dados (DPO):
        </LegalP>
        <LegalCallout title="Fale com a privacidade">
          <LegalList
            items={[
              <>
                <strong>E-mail:</strong>{" "}
                <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink>
              </>,
              <>
                <strong>Assunto sugerido:</strong> “Privacidade — [seu pedido]”
              </>,
              "Responderemos nos prazos legais aplicáveis, podendo solicitar confirmação de identidade quando necessário.",
            ]}
          />
        </LegalCallout>
        <LegalP>
          Você também pode consultar os{" "}
          <LegalLink href="/termos">Termos de Uso</LegalLink> e a{" "}
          <LegalLink href="/cookies">Política de Cookies</LegalLink>.
        </LegalP>
      </>
    ),
  },
];

const intro = (
  <div className="space-y-4">
    <LegalCallout title="Resumo rápido">
      <p>
        O AzeiteRacing coleta apenas os dados necessários para criar sua conta, autenticar seu acesso, operar saves e
        ligas e manter a plataforma segura. Não vendemos seus dados e você pode exercer seus direitos pela LGPD pelo
        e-mail de privacidade.
      </p>
    </LegalCallout>
    <LegalHighlights
      items={[
        {
          label: "01 · Transparência",
          title: "Dados mínimos",
          description: "Nome, e-mail, hash da senha, sessão e registros técnicos. Sem venda de dados.",
        },
        {
          label: "02 · Controle",
          title: "Você no comando",
          description: "Acesse, corrija, exclua ou revogue consentimentos quando quiser, pelos canais oficiais.",
        },
        {
          label: "03 · Segurança",
          title: "Proteção por padrão",
          description: "Senhas com Argon2id, sessão httpOnly e acesso administrativo restrito.",
        },
      ]}
    />
  </div>
);

export default function PrivacidadePage() {
  return (
    <LegalDocument
      active="privacidade"
      number="02"
      eyebrow="Política de Privacidade"
      title="Política de Privacidade"
      description="Como o AzeiteRacing coleta, usa, protege e compartilha seus dados pessoais — com linguagem clara e em conformidade com a LGPD."
      readingTime="9 min"
      intro={intro}
      sections={sections}
    />
  );
}
