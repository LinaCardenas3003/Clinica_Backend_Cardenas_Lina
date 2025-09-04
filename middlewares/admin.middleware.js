import permit from './role.middleware.js';

const adminMiddleware = permit('administrator');

export default adminMiddleware;
