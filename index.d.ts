export type CardButton = { text: string } & (
    | { id: string; url?: never; copy?: never; sections?: never }
    | { url: string; id?: never; copy?: never; sections?: never }
    | { copy: string; id?: never; url?: never; sections?: never }
    | {
        sections: Array<{
            title?: string;
            rows: Array<{
                title: string;
                rowId?: string;
                id?: string;
                description?: string;
            }>;
        }>;
        id?: never;
        url?: never;
        copy?: never;
    }
);

export type CardMedia =
    | Uint8Array
    | string
    | { url: string | URL }
    | { stream: AsyncIterable<Uint8Array> };

export interface CardContent {
    image?: CardMedia;
    video?: CardMedia;
    title?: string;
    text?: string;
    footer?: string;
    buttons: CardButton[];
    mentions?: string[];
}

export interface CardSendResult {
    key: {
        remoteJid: string;
        fromMe: boolean;
        id: string;
    };
    [key: string]: unknown;
}

/**
 * Sends an interactive native-flow card. Button rendering is controlled by WhatsApp clients
 * and servers; sendCard can fall back only when the interactive send reports an error.
 */
export type WASocketWithCards = Record<string, any> & {
    getViewOnceMessage(jid: string, id: string): Record<string, any> | undefined;
    sendCard(
        jid: string,
        card: CardContent,
        options?: object
    ): Promise<CardSendResult>;
};

export * from './lib/index.js';

export declare function makeWASocket(...args: any[]): WASocketWithCards;
export declare function makeAutoReconnectSocket(...args: any[]): WASocketWithCards;
export default makeWASocket;
