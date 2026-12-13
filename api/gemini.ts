import type { ServerResponse } from 'node:http';
import type { AccountRequest } from './_accountCore.js';
import { createShimReqRes } from './_expressShim.js';
import {
  handleAnalyzeRecitationRequest,
  handleChatRequest,
  handleDecisionsRequest,
  handleEmbedSearchRequest,
  handleSpeechRequest,
  handleTranscribeRequest,
  handleTranslateRequest,
} from '../server/geminiFeatures.js';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  const { shimReq, shimRes, pathname, searchParams } = await createShimReqRes(req, res);

  if (req.method !== 'POST') {
    shimRes.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const action =
    searchParams.get('action') ||
    pathname.replace(/^\/api\/gemini\/?/, '').split('/')[0] ||
    '';

  switch (action) {
    case 'chat':
      await handleChatRequest(shimReq, shimRes);
      return;
    case 'decisions':
      await handleDecisionsRequest(shimReq, shimRes);
      return;
    case 'embed-search':
      await handleEmbedSearchRequest(shimReq, shimRes);
      return;
    case 'speech':
      await handleSpeechRequest(shimReq, shimRes);
      return;
    case 'translate':
      await handleTranslateRequest(shimReq, shimRes);
      return;
    case 'analyze-recitation':
      await handleAnalyzeRecitationRequest(shimReq, shimRes);
      return;
    case 'transcribe':
      await handleTranscribeRequest(shimReq, shimRes);
      return;
    default:
      shimRes.status(404).json({ error: 'Gemini API route not found.' });
  }
}
