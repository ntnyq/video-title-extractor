import { splitWeights } from '../split.ts'
import weights from '../weights.json' with { type: 'json' }

export default splitWeights(weights).base
