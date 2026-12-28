import type { Metadata } from "next";
import CookieSettingsCard from "@/components/CookieSettingsCard";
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
  title: "Política de Cookies — AzeiteRacing",
  description:
    "Entenda quais cookies o AzeiteRacing usa, para que servem, quanto tempo duram e como gerenciar suas preferências.",
};

const sections: LegalSection[] = [
  {
    id: "o-que-sao",
    title: "O que são cookies e tecnologias semelhantes",
    content: (
      <>
        <LegalP>
          Cookies são pequenos arquivos de texto que um site armazena no seu navegador quando você o visita. Eles
          permitem, por exemplo, manter sua sessão de login ativa, lembrar preferências e entender como o site é
          utilizado.
        </LegalP>
        <LegalP>
          Também existem tecnologias semelhantes, como o <strong>armazenamento local (localStorage)</strong>, que
          guarda informações diretamente no navegador. Nesta política, tratamos cookies e tecnologias semelhantes de
          forma transparente.
        </LegalP>
        <LegalP>
          Cookies podem ser <strong>primeiros</strong> (definidos pelo próprio AzeiteRacing) ou{" "}
          <strong>de terceiros</strong> (definidos por outros domínios), e podem ser <strong>de sessão</strong>{" "}
          (apagados ao fechar o navegador) ou <strong>persistentes</strong> (permanecem por um prazo definido ou até
          serem apagados).
        </LegalP>
      </>
    ),
  },
  {
    id: "como-usamos",
    title: "Como usamos cookies no AzeiteRacing",
    content: (
      <>
        <LegalP>
          Priorizamos a privacidade e usamos apenas o mínimo necessário para o funcionamento da plataforma. Hoje,
          todos os cookies utilizados são de <strong>primeiros</strong> e se enquadram nas categorias{" "}
          <strong>essencial</strong> ou <strong>preferência</strong>.
        </LegalP>
        <LegalList
          items={[
            <>
              <strong>Essenciais:</strong> necessários para autenticar sua conta e manter sua sessão segura. Sem eles,
              o login e áreas restritas não funcionam.
            </>,
            <>
              <strong>Preferências:</strong> guardam escolhas suas, como tema claro/escuro e sua decisão sobre cookies
              opcionais.
            </>,
            <>
              <strong>Opcionais:</strong> atualmente não utilizamos cookies de analytics, publicidade ou rastreamento
              de terceiros. Se forem adicionados no futuro, dependerão do seu consentimento.
            </>,
          ]}
        />
      </>
    ),
  },
  {
    id: "cookies-atuais",
    title: "Cookies que utilizamos atualmente",
    content: (
      <>
        <LegalTable
          minWidth="700px"
          columns={["Nome", "Categoria", "Finalidade", "Duração", "Características"]}
          rows={[
            [
              "ar_session",
              "Essencial",
              "Manter sua sessão de login ativa e autenticar suas requisições com segurança.",
              "30 dias ou até o logout.",
              "Primeiro; httpOnly; SameSite=Lax; Secure em produção.",
            ],
            [
              "ar_cookie_consent",
              "Preferência",
              "Registrar se você aceitou ou recusou os cookies opcionais.",
              "1 ano.",
              "Primeiro; SameSite=Lax; Secure em https.",
            ],
          ]}
        />
        <LegalCallout tone="neutral" title="Sem cookies de terceiros no momento">
          <p>
            Atualmente o AzeiteRacing não utiliza Google Analytics, pixels de redes sociais, anúncios ou cookies de
            rastreamento de terceiros. A hospedagem pode gerar registros técnicos de acesso para segurança e
            funcionamento, conforme explicado na{" "}
            <LegalLink href="/privacidade">Política de Privacidade</LegalLink>.
          </p>
        </LegalCallout>
      </>
    ),
  },
  {
    id: "local-storage",
    title: "Armazenamento local (localStorage)",
    content: (
      <>
        <LegalP>
          Além dos cookies, utilizamos o armazenamento local do navegador para guardar preferências que não precisam
          ser enviadas ao servidor em todas as requisições:
        </LegalP>
        <LegalTable
          minWidth="620px"
          columns={["Chave", "Finalidade", "Conteúdo", "Duração"]}
          rows={[
            [
              "azeiteracing-theme",
              "Lembrar o tema escolhido (claro ou escuro).",
              "Valor “light” ou “dark”.",
              "Até você limpar os dados do navegador.",
            ],
            [
              "azeiteracing-cookie-consent",
              "Registrar sua escolha sobre cookies opcionais e a data/hora da decisão.",
              "JSON com a escolha (“accepted” ou “rejected”) e data de decisão.",
              "Até você limpar os dados do navegador.",
            ],
          ]}
        />
        <LegalP>
          O localStorage não é enviado automaticamente ao servidor a cada requisição, mas é usado apenas para
          preferências e não para rastreamento entre sites.
        </LegalP>
      </>
    ),
  },
  {
    id: "opcionais",
    title: "Cookies opcionais e de terceiros (futuro)",
    content: (
      <>
        <LegalP>
          Podemos adicionar no futuro cookies opcionais para entender melhor o uso da plataforma e melhorar sua
          experiência. Quando isso acontecer, eles serão ativados somente após o seu consentimento e esta política
          será atualizada com os nomes, fornecedores, finalidades e prazos de cada cookie.
        </LegalP>
        <LegalTable
          minWidth="620px"
          columns={["Categoria", "Exemplos de finalidade", "Ativação"]}
          rows={[
            [
              "Analytics",
              "Medir audiência, desempenho e melhorar a experiência de forma agregada.",
              "Somente com consentimento.",
            ],
            [
              "Marketing",
              "Mensurar campanhas e personalizar comunicações, quando aplicável.",
              "Somente com consentimento.",
            ],
            [
              "Preferências avançadas",
              "Lembrar ajustes adicionais de interface e acessibilidade.",
              "Conforme a natureza e o consentimento aplicável.",
            ],
          ]}
        />
        <LegalP>
          Você poderá aceitar ou recusar categorias separadamente, sem que isso impeça o funcionamento básico da
          plataforma.
        </LegalP>
      </>
    ),
  },
  {
    id: "preferencias",
    title: "Suas preferências e como gerenciar",
    subtitle: "Você pode revisar ou alterar sua escolha a qualquer momento.",
    content: (
      <>
        <LegalP>
          Na sua primeira visita ao AzeiteRacing, um aviso de cookies aparece após alguns segundos. Ao escolher{" "}
          <strong>Aceitar cookies</strong>, você autoriza o uso de cookies opcionais e tecnologias semelhantes. Ao
          escolher <strong>Recusar</strong>, os cookies opcionais permanecem desativados. Em ambos os casos, os
          cookies essenciais continuam ativos para manter seu login e a segurança da conta.
        </LegalP>

        <CookieSettingsCard />

        <div className="space-y-2">
          <p className="font-display text-sm font-semibold tracking-tight text-[var(--fg)]">
            Como a escolha é armazenada
          </p>
          <LegalList
            items={[
              <>
                Sua decisão é salva no <strong>localStorage</strong> deste navegador e no cookie{" "}
                <strong>ar_cookie_consent</strong> por até 1 ano. Por isso, o aviso não aparece novamente nesse
                navegador depois que você escolhe.
              </>,
              <>
                Se você limpar cookies e dados do navegador, trocar de dispositivo ou usar janela anônima, o aviso
                poderá aparecer novamente e sua escolha anterior não será recuperada automaticamente.
              </>,
              "A escolha de cookies opcionais não impede o acesso à sua conta nem o uso da plataforma.",
            ]}
          />
        </div>

        <div className="space-y-2">
          <p className="font-display text-sm font-semibold tracking-tight text-[var(--fg)]">
            Como bloquear ou apagar cookies no navegador
          </p>
          <LegalP>
            Você também pode gerenciar cookies pelas configurações do seu navegador, bloqueando cookies de terceiros
            ou apagando dados armazenados. Como cada navegador é diferente, consulte a seção de ajuda do navegador
            que você usa. Observe que bloquear cookies essenciais pode impedir o funcionamento do login.
          </LegalP>
        </div>
      </>
    ),
  },
  {
    id: "base-legal",
    title: "Base legal e LGPD",
    content: (
      <>
        <LegalList
          items={[
            <>
              <strong>Cookies essenciais:</strong> são tratados com base na execução do contrato e no legítimo
              interesse em garantir segurança e funcionamento da plataforma, pois sem eles o serviço de conta não
              opera.
            </>,
            <>
              <strong>Cookies de preferência:</strong> são usados para atender à sua escolha de interface ou
              consentimento, com base no legítimo interesse ou no consentimento, conforme aplicável.
            </>,
            <>
              <strong>Cookies opcionais e analytics/marketing:</strong> quando implementados, dependerão do seu
              consentimento livre, informado e inequívoco, podendo ser recusados sem prejuízo do serviço.
            </>,
          ]}
        />
        <LegalCallout title="Revogação do consentimento">
          <p>
            Você pode revogar seu consentimento a qualquer momento usando os botões acima ou apagando os dados do
            navegador. A revogação não torna ilegais os tratamentos realizados antes dela.
          </p>
        </LegalCallout>
        <LegalP>
          Esta política complementa a{" "}
          <LegalLink href="/privacidade">Política de Privacidade</LegalLink>, que explica os demais dados pessoais
          tratados, seus direitos como titular e os canais de contato.
        </LegalP>
      </>
    ),
  },
  {
    id: "retencao",
    title: "Retenção e atualizações",
    content: (
      <>
        <LegalP>
          Os cookies e o armazenamento local seguem os prazos indicados nas tabelas desta política ou até você
          apagá-los. Quando um cookie expira ou é removido, sua preferência pode deixar de ser lembrada.
        </LegalP>
        <LegalP>
          Podemos atualizar esta Política de Cookies sempre que alterarmos as tecnologias utilizadas, os fornecedores
          ou a legislação aplicável. A versão vigente ficará sempre disponível nesta página, com data de atualização
          e número de versão.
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
          Se você tiver dúvidas sobre esta Política de Cookies, sobre o uso de cookies no AzeiteRacing ou quiser
          exercer seus direitos previstos na LGPD, fale com a gente:
        </LegalP>
        <LegalCallout title="Canal de privacidade">
          <p>
            E-mail:{" "}
            <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink>
          </p>
          <p>
            Você também pode consultar os{" "}
            <LegalLink href="/termos">Termos de Uso</LegalLink> e a{" "}
            <LegalLink href="/privacidade">Política de Privacidade</LegalLink>.
          </p>
        </LegalCallout>
      </>
    ),
  },
];

const intro = (
  <div className="space-y-4">
    <LegalCallout title="Resumo rápido">
      <p>
        O AzeiteRacing usa dois cookies primeiros: <strong>ar_session</strong> (login, essencial) e{" "}
        <strong>ar_cookie_consent</strong> (sua escolha, 1 ano). Também guardamos tema e consentimento no
        localStorage. Não usamos cookies de analytics, publicidade ou terceiros hoje.
      </p>
    </LegalCallout>
    <LegalHighlights
      items={[
        {
          label: "01 · Essenciais",
          title: "Sempre ativos",
          description: "ar_session mantém seu login seguro e não depende de aceite.",
        },
        {
          label: "02 · Opcionais",
          title: "Só com seu aceite",
          description: "Analytics ou marketing só serão ativados se você aceitar.",
        },
        {
          label: "03 · Controle",
          title: "Você pode mudar",
          description: "Altere sua escolha abaixo ou limpe os dados do navegador quando quiser.",
        },
      ]}
    />
  </div>
);

export default function CookiesPage() {
  return (
    <LegalDocument
      active="cookies"
      number="03"
      eyebrow="Política de Cookies"
      title="Política de Cookies"
      description="Transparência total sobre os cookies e tecnologias armazenadas no seu navegador — o que usamos, por quê e como você controla suas preferências."
      readingTime="6 min"
      intro={intro}
      sections={sections}
    />
  );
}
