import { inGroup } from '../group.mjs';
import bribe from './bribe.mjs';
import fundUpgrade from './fund-upgrade.mjs';
import muncherUpgrade from './muncher-upgrade.mjs';
import owl from './owl.mjs';
import statue from './statue.mjs';

export default inGroup('World 1', [statue, bribe, muncherUpgrade, fundUpgrade, owl]);
