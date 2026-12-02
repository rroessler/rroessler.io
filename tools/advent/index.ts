/// Package Modules
import { Extract } from './extract';

//  TASK RUNNER  //

// get the available solutions we can find
await Extract().then((solutions) => Promise.all(solutions.map((solution) => solution.extract())));
