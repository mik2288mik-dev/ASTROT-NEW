import { pollLoginRelay } from '../../../lib/loginRelay';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };
export default pollLoginRelay;
