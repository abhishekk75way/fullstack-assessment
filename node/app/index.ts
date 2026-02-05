import * as moduleAlias from 'module-alias';
moduleAlias.addAlias('@', __dirname);
import 'dotenv/config';
import app from './app';
import { config } from '@/common/config/config';
import '@/common/helpers/notification';

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default server;