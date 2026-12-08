// karma.conf.js
module.exports = function (config, pruebas = 'src/test/**/*.spec.jsx', conCobertura = false) {
 config.set({
   frameworks: ['jasmine', 'webpack'],
   files: [
     'src/test/setupTests.js',
     pruebas
   ],
   preprocessors: {
     'src/test/setupTests.js': ['webpack'],
     [pruebas]: ['webpack']
   },

   webpack: {
     mode: 'development',
     module: {
       rules: [
         {
           test: /\.jsx?$/,
           exclude: /node_modules/,
           use: {
             loader: 'babel-loader',
             options: {
               plugins: conCobertura ? [[
                 'babel-plugin-istanbul',
                 { include: ['src/pages/contacto.jsx', 'src/pages/RegistroAdmin.jsx', 'src/components/organisms/ContactForm.jsx'] },
               ]] : [],
             },
           },
         },
         {
           test: /\.css$/,
           use: ['style-loader', 'css-loader'],
         },
       ],
     },
     resolve: {
       extensions: ['.js', '.jsx'],
     },
   },
   reporters: ['progress', 'kjhtml', 'coverage'],
   coverageReporter: {
     reporters: [{ type: 'html' }, { type: 'text-summary' }],
     dir: 'coverage/',
   },
   browsers: ['ChromeHeadless'],
   singleRun: true,
   restartOnFileChange: true,
   plugins: [
     'karma-jasmine',
     'karma-webpack',
     'karma-chrome-launcher',
     'karma-coverage',
     'karma-jasmine-html-reporter'
   ]
 });
};
