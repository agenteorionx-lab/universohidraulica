/**
 * DADOS DO CATÁLOGO - TORNEARIA FRESADORA UNIVERSO
 * ---------------------------------------------------------------------------
 * 7 categorias | 27 linhas de peças | 103 fotos otimizadas em WebP (1000x1000)
 * Nota: o campo "descricao" é usado como palavras-chave na busca rápida.
 */

const CATALOGO_WHATSAPP = "556933213929";

const CATALOGO_CATEGORIAS = [
    { id: "engrenagens", nome: "Engrenagens" },
    { id: "eixos", nome: "Eixos" },
    { id: "bombas", nome: "Bombas e Comandos" },
    { id: "pistoes", nome: "Pistões e Cilindros" },
    { id: "bronze", nome: "Peças de Bronze" },
    { id: "diversas", nome: "Peças Diversas" },
    { id: "projetos", nome: "Projetos 3D" }
];

const CATALOGO_ITENS = [
    // =========================================================================
    // 1. ENGRENAGENS (8 linhas | 31 fotos)
    // =========================================================================
    {
        id: "coroas-grande-porte",
        nome: "Coroas e Engrenagens de Grande Porte",
        categoria: "engrenagens",
        descricao: "coroa grande porte pesada industrial agricola recuperacao sob medida",
        fotos: [
            "catalogo/engrenagem/engrenagem-grande-porte-01.webp",
            "catalogo/engrenagem/engrenagem-grande-porte-02.webp",
            "catalogo/engrenagem/engrenagem-grande-porte-03.webp",
            "catalogo/engrenagem/engrenagem-grande-porte-04.webp",
            "catalogo/engrenagem/engrenagem-grande-porte-05.webp"
        ]
    },
    {
        id: "engrenagens-helicoidais",
        nome: "Engrenagens Helicoidais",
        categoria: "engrenagens",
        descricao: "engrenagem helicoidal dentes inclinados chaveta redutor",
        fotos: [
            "catalogo/engrenagem/engrenagem-helicoidal-01.webp",
            "catalogo/engrenagem/engrenagem-helicoidal-02.webp",
            "catalogo/engrenagem/engrenagem-helicoidal-03.webp",
            "catalogo/engrenagem/engrenagem-helicoidal-04.webp",
            "catalogo/engrenagem/engrenagem-helicoidal-05.webp",
            "catalogo/engrenagem/engrenagem-helicoidal-06.webp"
        ]
    },
    {
        id: "engrenagens-dentes-retos",
        nome: "Engrenagens de Dentes Retos e Pinhões",
        categoria: "engrenagens",
        descricao: "engrenagem reta pinhao dentes retos aco chaveta estoque",
        fotos: [
            "catalogo/engrenagem/engrenagem-dentes-retos-01.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-02.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-03.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-04.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-05.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-06.webp",
            "catalogo/engrenagem/engrenagem-dentes-retos-07.webp",
            "catalogo/engrenagem/engrenagem-estoque-variado-01.webp"
        ]
    },
    {
        id: "conjuntos-planetarios",
        nome: "Conjuntos Planetários e Coroas Internas",
        categoria: "engrenagens",
        descricao: "planetaria coroa interna dentes internos satelites redutor",
        fotos: [
            "catalogo/engrenagem/engrenagem-coroa-interna-01.webp",
            "catalogo/engrenagem/engrenagem-coroa-interna-02.webp",
            "catalogo/engrenagem/engrenagem-coroa-interna-03.webp",
            "catalogo/engrenagem/engrenagem-coroa-interna-04.webp"
        ]
    },
    {
        id: "engrenagens-bronze",
        nome: "Engrenagens de Bronze",
        categoria: "engrenagens",
        descricao: "engrenagem bronze coroa bronze usinagem sob medida",
        fotos: [
            "catalogo/engrenagem/engrenagem-bronze-01.webp",
            "catalogo/engrenagem/engrenagem-bronze-02.webp",
            "catalogo/engrenagem/engrenagem-bronze-03.webp"
        ]
    },
    {
        id: "eixos-pinhoes",
        nome: "Eixos Pinhões e Estriados",
        categoria: "engrenagens",
        descricao: "eixo pinhao helicoidal estriado transmissao",
        fotos: [
            "catalogo/engrenagem/engrenagem-eixo-pinhao-01.webp",
            "catalogo/engrenagem/engrenagem-eixo-pinhao-02.webp",
            "catalogo/engrenagem/engrenagem-eixo-pinhao-03.webp"
        ]
    },
    {
        id: "engrenagens-conicas",
        nome: "Engrenagens Cônicas",
        categoria: "engrenagens",
        descricao: "engrenagem conica diferencial transmissao angular",
        fotos: [
            "catalogo/engrenagem/engrenagem-conica-01.webp"
        ]
    },
    {
        id: "rodas-dentadas-corrente",
        nome: "Rodas Dentadas para Corrente",
        categoria: "engrenagens",
        descricao: "roda dentada corrente engrenagem corrente cubo estriado",
        fotos: [
            "catalogo/engrenagem/engrenagem-corrente-01.webp"
        ]
    },

    // =========================================================================
    // 2. EIXOS (4 linhas | 16 fotos)
    // =========================================================================
    {
        id: "eixos-estriados",
        nome: "Eixos Estriados",
        categoria: "eixos",
        descricao: "eixo estriado ponta estriada cardan cremalheira transmissao",
        fotos: [
            "catalogo/eixos/eixo-estriado-01.webp",
            "catalogo/eixos/eixo-estriado-02.webp",
            "catalogo/eixos/eixo-estriado-03.webp",
            "catalogo/eixos/eixo-estriado-04.webp",
            "catalogo/eixos/eixo-estriado-05.webp",
            "catalogo/eixos/eixo-estriado-06.webp"
        ]
    },
    {
        id: "eixos-flangeados-engrenados",
        nome: "Eixos com Flange e Engrenados",
        categoria: "eixos",
        descricao: "eixo flangeado flange furada eixo engrenado ponta de eixo",
        fotos: [
            "catalogo/eixos/eixo-flangeado-01.webp",
            "catalogo/eixos/eixo-flangeado-02.webp",
            "catalogo/eixos/eixo-flangeado-03.webp"
        ]
    },
    {
        id: "eixos-roscados-fusos",
        nome: "Eixos Roscados e Fusos",
        categoria: "eixos",
        descricao: "eixo roscado fuso barra roscada parafuso grande porte",
        fotos: [
            "catalogo/eixos/eixo-roscado-01.webp",
            "catalogo/eixos/eixo-roscado-02.webp"
        ]
    },
    {
        id: "eixos-escalonados-pinos",
        nome: "Eixos Escalonados e Pinos",
        categoria: "eixos",
        descricao: "eixo escalonado pino eixo macico chaveta torneado",
        fotos: [
            "catalogo/eixos/eixo-escalonado-01.webp",
            "catalogo/eixos/eixo-escalonado-02.webp",
            "catalogo/eixos/eixo-escalonado-03.webp",
            "catalogo/eixos/eixo-escalonado-04.webp",
            "catalogo/eixos/eixo-escalonado-05.webp"
        ]
    },

    // =========================================================================
    // 3. BOMBAS E COMANDOS (2 linhas | 7 fotos)
    // =========================================================================
    {
        id: "bombas-motores-hidraulicos",
        nome: "Bombas e Motores Hidráulicos",
        categoria: "bombas",
        descricao: "bomba hidraulica motor hidraulico hyva engrenagem pistao",
        fotos: [
            "catalogo/bombas/bomba-hidraulica-01.webp",
            "catalogo/bombas/bomba-hidraulica-02.webp",
            "catalogo/bombas/bomba-hidraulica-03.webp",
            "catalogo/bombas/bomba-hidraulica-04.webp",
            "catalogo/bombas/bomba-hidraulica-05.webp"
        ]
    },
    {
        id: "comandos-blocos-hidraulicos",
        nome: "Comandos e Blocos Hidráulicos",
        categoria: "bombas",
        descricao: "comando hidraulico bloco valvula distribuidor",
        fotos: [
            "catalogo/bombas/comando-hidraulico-01.webp",
            "catalogo/bombas/comando-hidraulico-02.webp"
        ]
    },

    // =========================================================================
    // 4. PISTÕES E CILINDROS (1 linha | 4 fotos)
    // =========================================================================
    {
        id: "pistoes-cilindros-hidraulicos",
        nome: "Pistões e Cilindros Hidráulicos",
        categoria: "pistoes",
        descricao: "pistao cilindro hidraulico haste camisa recuperacao fabricacao",
        fotos: [
            "catalogo/pistoes/pistao-hidraulico-01.webp",
            "catalogo/pistoes/pistao-hidraulico-02.webp",
            "catalogo/pistoes/pistao-hidraulico-03.webp",
            "catalogo/pistoes/pistao-hidraulico-04.webp"
        ]
    },

    // =========================================================================
    // 5. PEÇAS DE BRONZE (2 linhas | 8 fotos)
    // =========================================================================
    {
        id: "buchas-aneis-bronze",
        nome: "Buchas e Anéis de Bronze",
        categoria: "bronze",
        descricao: "bucha bronze anel bronze desgaste mancal lubrificacao",
        fotos: [
            "catalogo/pecas_bronze/bronze-bucha-01.webp",
            "catalogo/pecas_bronze/bronze-bucha-02.webp",
            "catalogo/pecas_bronze/bronze-bucha-03.webp",
            "catalogo/pecas_bronze/bronze-bucha-04.webp",
            "catalogo/pecas_bronze/bronze-bucha-05.webp"
        ]
    },
    {
        id: "tarugos-barras-bronze",
        nome: "Tarugos e Barras de Bronze",
        categoria: "bronze",
        descricao: "tarugo bronze barra furada macica materia prima usinagem",
        fotos: [
            "catalogo/pecas_bronze/bronze-tarugo-01.webp",
            "catalogo/pecas_bronze/bronze-tarugo-02.webp",
            "catalogo/pecas_bronze/bronze-tarugo-03.webp"
        ]
    },

    // =========================================================================
    // 6. PEÇAS DIVERSAS (8 linhas | 28 fotos)
    // =========================================================================
    {
        id: "conjuntos-molas",
        nome: "Conjuntos de Molas e Amortecedores",
        categoria: "diversas",
        descricao: "mola amortecedor tensor esteira suspensao pesada",
        fotos: [
            "catalogo/pecas_diversas/diversas-molas-01.webp",
            "catalogo/pecas_diversas/diversas-molas-02.webp",
            "catalogo/pecas_diversas/diversas-molas-03.webp"
        ]
    },
    {
        id: "roscas-transportadoras",
        nome: "Roscas Sem-Fim e Transportadoras",
        categoria: "diversas",
        descricao: "rosca sem fim caracol helicoidal transportadora agricola",
        fotos: [
            "catalogo/pecas_diversas/diversas-rosca-01.webp",
            "catalogo/pecas_diversas/diversas-rosca-02.webp"
        ]
    },
    {
        id: "suportes-bracos-articulacao",
        nome: "Suportes, Braços e Articulações",
        categoria: "diversas",
        descricao: "suporte braco articulacao garfo alavanca engate pesado",
        fotos: [
            "catalogo/pecas_diversas/diversas-suporte-01.webp",
            "catalogo/pecas_diversas/diversas-suporte-02.webp",
            "catalogo/pecas_diversas/diversas-suporte-03.webp",
            "catalogo/pecas_diversas/diversas-suporte-04.webp",
            "catalogo/pecas_diversas/diversas-suporte-05.webp",
            "catalogo/pecas_diversas/diversas-suporte-06.webp"
        ]
    },
    {
        id: "mancais-olhais-hastes",
        nome: "Mancais, Olhais e Hastes",
        categoria: "diversas",
        descricao: "mancal olhal haste base articulada pino",
        fotos: [
            "catalogo/pecas_diversas/diversas-mancal-01.webp",
            "catalogo/pecas_diversas/diversas-mancal-02.webp",
            "catalogo/pecas_diversas/diversas-mancal-03.webp"
        ]
    },
    {
        id: "flanges-cubos-polias",
        nome: "Flanges, Cubos e Polias",
        categoria: "diversas",
        descricao: "flange cubo polia roldana acoplamento tampa ponteira",
        fotos: [
            "catalogo/pecas_diversas/diversas-flange-01.webp",
            "catalogo/pecas_diversas/diversas-flange-02.webp",
            "catalogo/pecas_diversas/diversas-flange-03.webp",
            "catalogo/pecas_diversas/diversas-flange-04.webp",
            "catalogo/pecas_diversas/diversas-flange-05.webp",
            "catalogo/pecas_diversas/diversas-flange-06.webp"
        ]
    },
    {
        id: "rolos-cilindros-industriais",
        nome: "Rolos e Cilindros Industriais",
        categoria: "diversas",
        descricao: "rolo cilindro tambor industrial eixo",
        fotos: [
            "catalogo/pecas_diversas/diversas-rolo-01.webp",
            "catalogo/pecas_diversas/diversas-rolo-02.webp"
        ]
    },
    {
        id: "buchas-luvas-aco",
        nome: "Buchas, Luvas e Acoplamentos de Aço",
        categoria: "diversas",
        descricao: "bucha luva estriada acoplamento aco anel usinado",
        fotos: [
            "catalogo/pecas_diversas/diversas-luva-01.webp",
            "catalogo/pecas_diversas/diversas-luva-02.webp",
            "catalogo/pecas_diversas/diversas-luva-03.webp"
        ]
    },
    {
        id: "valvulas-acessorios-hidraulicos",
        nome: "Válvulas, Kits e Acessórios Hidráulicos",
        categoria: "diversas",
        descricao: "valvula alavanca hidromas kit hidraulico reservatorio atuador hidraulico",
        fotos: [
            "catalogo/pecas_diversas/diversas-valvula-04.webp",
            "catalogo/pecas_diversas/diversas-valvula-02.webp",
            "catalogo/pecas_diversas/diversas-valvula-01.webp",
            "catalogo/pecas_diversas/diversas-valvula-03.webp"
        ]
    },

    // =========================================================================
    // 7. PROJETOS PERSONALIZADOS / 3D (2 linhas | 8 fotos)
    // =========================================================================
    {
        id: "modelagem-3d-pecas",
        nome: "Modelagem 3D de Peças Sob Medida",
        categoria: "projetos",
        descricao: "projeto 3d cad modelagem sob medida flange bucha polia",
        fotos: [
            "catalogo/projetos_personalizados/projeto-3d-01.webp",
            "catalogo/projetos_personalizados/projeto-3d-02.webp",
            "catalogo/projetos_personalizados/projeto-3d-03.webp",
            "catalogo/projetos_personalizados/projeto-3d-04.webp"
        ]
    },
    {
        id: "projetos-estruturas-suportes-3d",
        nome: "Projetos de Estruturas e Suportes 3D",
        categoria: "projetos",
        descricao: "projeto estrutural suporte braco haste cad 3d",
        fotos: [
            "catalogo/projetos_personalizados/projeto-estrutura-01.webp",
            "catalogo/projetos_personalizados/projeto-estrutura-02.webp",
            "catalogo/projetos_personalizados/projeto-estrutura-03.webp",
            "catalogo/projetos_personalizados/projeto-estrutura-04.webp"
        ]
    }
];
