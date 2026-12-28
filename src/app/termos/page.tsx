import type { Metadata } from "next";
import LegalDocument, { type LegalSection } from "@/components/LegalDocument";
import {
  LegalCallout,
  LegalHighlights,
  LegalLink,
  LegalList,
  LegalP,
} from "@/components/LegalContent";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Termos de Uso — AzeiteRacing",
  description:
    "Regras de uso, conta, saves, ligas, propriedade intelectual e responsabilidades do AzeiteRacing.",
};

const sections: LegalSection[] = [
  {
    id: "aceitacao",
    title: "Aceitação dos Termos",
    content: (
      <>
        <LegalP>
          Estes Termos de Uso (“Termos”) regem o acesso e a utilização do <strong>AzeiteRacing</strong>{" "}
          (“AzeiteRacing”, “plataforma”, “nós”), incluindo o site, o hub, as áreas de conta, os saves, as ligas e
          demais funcionalidades disponibilizadas.
        </LegalP>
        <LegalP>
          Ao acessar ou usar a plataforma, você declara que leu, entendeu e concorda com estes Termos, com a{" "}
          <LegalLink href="/privacidade">Política de Privacidade</LegalLink> e com a{" "}
          <LegalLink href="/cookies">Política de Cookies</LegalLink>, que são partes integrantes e indissociáveis
          deste documento. Caso não concorde, interrompa o uso imediatamente.
        </LegalP>
        <LegalCallout tone="neutral" title="Direitos garantidos por lei">
          <p>
            Estes Termos não afastam direitos garantidos pela legislação brasileira, especialmente os direitos do
            consumidor previstos no Código de Defesa do Consumidor (Lei nº 8.078/1990) e os direitos previstos na
            LGPD (Lei nº 13.709/2018).
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "sobre",
    title: "Sobre o AzeiteRacing",
    content: (
      <>
        <LegalP>
          O AzeiteRacing é uma plataforma e simulador de gestão de corridas. A experiência permite acompanhar ligas,
          equipes, pilotos, calendário, etapas e resultados e, futuramente, criar saves de singleplayer, modos
          cooperativos, multiplayer e ligas próprias.
        </LegalP>
        <LegalP>
          O projeto é <strong>independente</strong> e não possui vínculo, patrocínio, autorização ou afiliação com a
          FIA, Fórmula 1, equipes, fabricantes, circuitos ou qualquer outra entidade esportiva real. Nomes de
          campeonatos, equipes ou eventos eventualmente exibidos têm finalidade informativa ou de contextualização.
        </LegalP>
        <LegalP>
          Funcionalidades marcadas como “em breve” ou “em desenvolvimento” podem ser alteradas, adiadas ou
          descontinuadas sem aviso prévio, sem que isso gere direito a indenização.
        </LegalP>
      </>
    ),
  },
  {
    id: "cadastro",
    title: "Cadastro, conta e segurança",
    content: (
      <>
        <LegalP>
          Para usar determinadas áreas, você precisa criar uma conta com nome, e-mail e senha. Você se compromete a
          fornecer dados verdadeiros, completos e atualizados e a mantê-los corretos.
        </LegalP>
        <LegalList
          items={[
            <>
              Sua conta é <strong>pessoal e intransferível</strong>; você é responsável por toda atividade realizada
              com suas credenciais.
            </>,
            <>
              Mantenha sua senha em sigilo e use uma senha forte. Não compartilhe sua conta com terceiros.
            </>,
            <>
              Avise imediatamente pelo e-mail{" "}
              <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink> se suspeitar de
              acesso não autorizado.
            </>,
            "Não compartilhe, venda, ceda, alugue ou transfira sua conta ou credenciais a terceiros.",
            "Podemos solicitar verificações adicionais de segurança quando identificarmos atividade suspeita.",
          ]}
        />
        <LegalP>
          As senhas são armazenadas apenas em formato de hash seguro (Argon2id), nunca em texto puro. Ainda assim, a
          segurança da sua conta também depende da proteção das suas credenciais e do seu dispositivo.
        </LegalP>
      </>
    ),
  },
  {
    id: "idade",
    title: "Idade mínima e menores de idade",
    content: (
      <>
        <LegalP>
          A plataforma é destinada a pessoas com <strong>pelo menos 13 anos de idade</strong>. Usuários entre 13 e 18
          anos devem usar o serviço com ciência e autorização de pai, mãe ou responsável legal, que também se
          responsabiliza pelo uso.
        </LegalP>
        <LegalP>
          Menores de 13 anos não devem criar conta nem fornecer dados pessoais. Caso identifiquemos um cadastro nessa
          situação, a conta poderá ser encerrada e os dados tratados conforme a LGPD e a Política de Privacidade.
        </LegalP>
        <LegalCallout title="Responsáveis legais">
          <p>
            Se você é pai, mãe ou responsável legal e identificou uma conta criada por menor de 13 anos, entre em
            contato pelo e-mail{" "}
            <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink> para solicitar a
            análise e a exclusão dos dados.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "uso-aceitavel",
    title: "Uso aceitável e conduta",
    content: (
      <>
        <LegalP>
          Você concorda em usar o AzeiteRacing de forma ética, lícita e respeitosa. Ao usar a plataforma, você não
          poderá:
        </LegalP>
        <LegalList
          items={[
            "Violar leis, direitos de terceiros, estes Termos ou políticas da plataforma.",
            "Tentar invadir, burlar, sobrecarregar, prejudicar ou obter acesso não autorizado a sistemas, contas ou dados.",
            "Usar bots, scripts, automações, scrapers ou ferramentas semelhantes sem autorização expressa.",
            "Praticar ou incentivar fraudes, manipulação de resultados, exploits ou obtenção de vantagens indevidas.",
            "Publicar conteúdo ilegal, ofensivo, discriminatório, ameaçador, spam ou que viole direitos autorais, de imagem ou privacidade.",
            "Apropriar-se da identidade de outra pessoa ou criar contas falsas.",
            "Copiar, modificar, distribuir, vender ou explorar comercialmente a plataforma sem autorização.",
          ]}
        />
        <LegalP>
          Podemos remover conteúdos, limitar recursos, suspender ou encerrar contas que violem estas regras, sem
          prejuízo de outras medidas legais cabíveis.
        </LegalP>
      </>
    ),
  },
  {
    id: "saves",
    title: "Saves, progresso e dados de jogo",
    content: (
      <>
        <LegalP>
          Os saves de singleplayer, quando disponibilizados, ficam vinculados à sua conta e podem ocupar uma
          quantidade limitada de slots, conforme as regras exibidas na interface.
        </LegalP>
        <LegalList
          items={[
            "O progresso pode ser alterado por atualizações de versão, ajustes de balanceamento ou correções de erros.",
            "Não garantimos armazenamento permanente nem backup externo; faça seus próprios registros se considerar necessário.",
            "Saves podem ser encerrados ou excluídos em caso de inatividade prolongada, violação destes Termos, encerramento da conta ou manutenção.",
            "Saves, itens virtuais, moedas e benefícios não têm valor monetário real e não podem ser vendidos, trocados ou transferidos fora da plataforma.",
            "Não nos responsabilizamos por perda decorrente de fatores fora do nosso controle razoável, incluindo falhas de conexão, dispositivos ou serviços de terceiros.",
          ]}
        />
      </>
    ),
  },
  {
    id: "ligas",
    title: "Ligas, competições e conteúdo enviado",
    content: (
      <>
        <LegalP>
          A plataforma pode oferecer ligas oficiais e/ou criadas por usuários, rankings, calendários e competições.
          Regras específicas podem ser exibidas no regulamento de cada liga, prevalecendo sobre estes Termos no que
          for específico.
        </LegalP>
        <LegalP>
          Você se compromete a competir de forma justa. Resultados e classificações podem ser revisados ou ajustados
          em caso de erro técnico, fraude ou violação de regras.
        </LegalP>
        <LegalP>
          Ao enviar nomes, textos, imagens ou outros conteúdos (“Conteúdo do Usuário”), você declara ter direito de
          usá-los e concede ao AzeiteRacing licença gratuita, não exclusiva e mundial para hospedar, exibir, reproduzir
          e adaptar esse conteúdo apenas para operar, divulgar e melhorar a plataforma, pelo tempo necessário. Você é
          responsável pelo conteúdo que publica.
        </LegalP>
        <LegalP>
          Premiações, quando existirem, serão regidas por regulamento próprio, com regras, prazos e eventuais
          restrições.
        </LegalP>
      </>
    ),
  },
  {
    id: "propriedade",
    title: "Propriedade intelectual",
    content: (
      <>
        <LegalP>
          O AzeiteRacing, sua marca, logotipo, identidade visual, código-fonte, banco de dados, textos, layouts,
          gráficos e demais elementos originais são de propriedade do AzeiteRacing ou de seus licenciadores e
          protegidos pela Lei de Propriedade Industrial (Lei nº 9.279/1996), pela Lei de Direitos Autorais (Lei nº
          9.610/1998) e demais leis aplicáveis.
        </LegalP>
        <LegalP>
          É concedida a você uma licença limitada, revogável, não exclusiva e não transferível para acessar e usar a
          plataforma para fins pessoais e não comerciais, conforme estes Termos. Não é permitido copiar, modificar,
          distribuir, vender, alugar, sublicenciar, fazer engenharia reversa ou explorar comercialmente a plataforma
          sem autorização prévia por escrito.
        </LegalP>
        <LegalP>
          Marcas, nomes e sinais de terceiros eventualmente mencionados pertencem aos seus respectivos titulares e
          são usados apenas para identificação ou referência.
        </LegalP>
        <LegalP>
          Sugestões e feedbacks enviados voluntariamente podem ser usados por nós sem obrigação de compensação ou
          confidencialidade.
        </LegalP>
      </>
    ),
  },
  {
    id: "disponibilidade",
    title: "Disponibilidade, manutenção e alterações",
    content: (
      <>
        <LegalP>
          A plataforma é fornecida no estado em que se encontra (“as is”) e conforme a disponibilidade. Podemos
          realizar manutenções programadas ou emergenciais, atualizar versões e modificar regras de jogo, recursos,
          limites e funcionalidades a qualquer momento.
        </LegalP>
        <LegalP>
          Não garantimos que o serviço será ininterrupto, livre de erros ou disponível em todos os dispositivos.
          Interrupções temporárias podem ocorrer por falhas de hospedagem, banco de dados, internet, energia, ataques
          ou casos fortuitos e de força maior.
        </LegalP>
        <LegalP>
          Funcionalidades anunciadas como futuras são apenas expectativas e não constituem promessa de entrega em
          prazo determinado.
        </LegalP>
      </>
    ),
  },
  {
    id: "suspensao",
    title: "Suspensão e encerramento",
    content: (
      <>
        <LegalP>
          Você pode encerrar sua conta a qualquer momento entrando em contato pelo e-mail indicado nesta página.
          Podemos suspender ou encerrar sua conta, temporária ou definitivamente, se:
        </LegalP>
        <LegalList
          items={[
            "Houve violação destes Termos, da lei ou de direitos de terceiros.",
            "Identificarmos risco de fraude, abuso, segurança ou prejuízo à comunidade.",
            "Houve uso indevido de recursos, tentativa de burlar sistemas ou manipulação de competições.",
            "For necessário por ordem judicial, autoridade competente ou obrigação legal.",
          ]}
        />
        <LegalP>
          Quando possível e legalmente permitido, avisaremos sobre a medida e o motivo. O encerramento não afasta
          responsabilidades já assumidas e não gera direito a restituição de valores ou benefícios, salvo disposição
          legal em contrário.
        </LegalP>
      </>
    ),
  },
  {
    id: "responsabilidade",
    title: "Limitação de responsabilidade",
    content: (
      <>
        <LegalP>
          Na máxima extensão permitida pela legislação aplicável, o AzeiteRacing não será responsável por danos
          indiretos, lucros cessantes, perda de oportunidades, perda de dados decorrente de falha do usuário, uso de
          dispositivos inseguros ou serviços de terceiros.
        </LegalP>
        <LegalP>
          Você é responsável por manter backup de informações importantes, proteger suas credenciais e usar
          dispositivos e conexões seguras.
        </LegalP>
        <LegalCallout tone="neutral" title="Direitos do consumidor preservados">
          <p>
            Nada nestes Termos exclui ou limita direitos irrenunciáveis do consumidor ou responsabilidades que não
            possam ser afastadas por lei, incluindo as previstas no Código de Defesa do Consumidor.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "privacidade",
    title: "Privacidade e cookies",
    content: (
      <>
        <LegalP>
          O tratamento de dados pessoais e o uso de cookies são explicados na{" "}
          <LegalLink href="/privacidade">Política de Privacidade</LegalLink> e na{" "}
          <LegalLink href="/cookies">Política de Cookies</LegalLink>, que complementam estes Termos. Ao usar a
          plataforma, você declara estar ciente dessas políticas.
        </LegalP>
        <LegalCallout tone="neutral" title="Documentos relacionados">
          <p>
            Recomendamos a leitura conjunta dos três documentos da Central Legal do AzeiteRacing: Termos de Uso,
            Política de Privacidade e Política de Cookies.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "alteracoes",
    title: "Alterações destes Termos",
    content: (
      <>
        <LegalP>
          Podemos atualizar estes Termos para refletir mudanças na plataforma, na legislação ou por motivos de
          segurança. A versão vigente sempre será publicada nesta página, com data de atualização e número de versão.
        </LegalP>
        <LegalP>
          Alterações relevantes serão comunicadas por meio de aviso na plataforma, no hub ou por e-mail quando
          cabível, com antecedência razoável quando possível. O uso continuado após a entrada em vigor implica
          concordância com os Termos atualizados.
        </LegalP>
      </>
    ),
  },
  {
    id: "legislacao",
    title: "Legislação aplicável e foro",
    content: (
      <>
        <LegalP>
          Estes Termos são regidos pelas leis da República Federativa do Brasil, em especial o Código Civil, o Código
          de Defesa do Consumidor, o Marco Civil da Internet (Lei nº 12.965/2014) e a LGPD (Lei nº 13.709/2018).
        </LegalP>
        <LegalP>
          Fica eleito o foro da comarca de domicílio do usuário para resolver controvérsias, quando aplicável a
          relação de consumo, ou outro foro competente nos termos da lei. Antes de qualquer medida judicial, as
          partes se comprometem a tentar solução amigável pelo canal de contato.
        </LegalP>
      </>
    ),
  },
  {
    id: "contato",
    title: "Contato",
    content: (
      <>
        <LegalP>
          Dúvidas, solicitações ou comunicações sobre estes Termos devem ser enviadas para{" "}
          <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink>. Responderemos nos
          prazos legais aplicáveis.
        </LegalP>
        <LegalP>
          Para assuntos de privacidade e dados pessoais, consulte também a{" "}
          <LegalLink href="/privacidade">Política de Privacidade</LegalLink>.
        </LegalP>
      </>
    ),
  },
];

const intro = (
  <div className="space-y-4">
    <LegalCallout title="Resumo rápido">
      <p>
        Estes Termos regulam o acesso e o uso do AzeiteRacing. Ao criar uma conta, acessar o hub ou utilizar qualquer
        recurso da plataforma, você concorda com as regras abaixo. Se não concordar, não utilize o serviço.
      </p>
    </LegalCallout>
    <LegalHighlights
      items={[
        {
          label: "01 · Conta",
          title: "Sua conta é pessoal",
          description: "Mantenha seus dados corretos e sua senha protegida. Você é responsável pelo uso da conta.",
        },
        {
          label: "02 · Comunidade",
          title: "Jogo limpo e respeito",
          description: "Fraudes, abusos, exploits e conteúdo ilegal podem levar à suspensão da conta.",
        },
        {
          label: "03 · Conteúdo",
          title: "Saves e propriedade",
          description: "Saves pertencem à sua conta, mas não têm valor monetário e podem mudar com atualizações.",
        },
      ]}
    />
  </div>
);

export default function TermosPage() {
  return (
    <LegalDocument
      active="termos"
      number="01"
      eyebrow="Termos de Uso"
      title="Termos de Uso"
      description="As regras claras para usar o AzeiteRacing, criar sua conta, participar das ligas e aproveitar os saves com segurança e jogo limpo."
      readingTime="8 min"
      intro={intro}
      sections={sections}
    />
  );
}
