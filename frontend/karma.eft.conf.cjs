module.exports = function (config) {
  require('./karma.conf.cjs')(config, 'src/test/pages/{Contacto,RegistroAdmin}.spec.jsx', true);
};
