import Express from 'express';
import graphqlHTTP from 'express-graphql';
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import compression from 'compression';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import path from 'path';
import IntlWrapper from '../client/modules/Intl/IntlWrapper';
import morgan from 'morgan';

// Webpack Requirements
import webpack from 'webpack';
import config from '../webpack.config.dev';
import webpackDevMiddleware from 'webpack-dev-middleware';
import webpackHotMiddleware from 'webpack-hot-middleware';



new webpack.DefinePlugin({
  'process.env': {
    'FLUENTFFMPEG_COV': false
  }
})



global.appRoot = path.resolve(__dirname);

// Initialize the Express App
const app = new Express();


console.log('process', process.env.FLUENTFFMPEG_COV)

// Run Webpack dev server in development mode
if (process.env.NODE_ENV === 'development') {
  const compiler = webpack(config);

  console.log('???', compiler)

  app.use(webpackDevMiddleware(compiler, { noInfo: true, publicPath: config.output.publicPath }));
  app.use(webpackHotMiddleware(compiler));
}




//React And Redux Setup
import { configureStore } from '../client/store';
import { Provider } from 'react-redux';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { match, RouterContext } from 'react-router';
import Helmet from 'react-helmet';
import * as fs from 'fs';
// Http And Https 
import * as httpServer from 'http';
import * as httpsServer from 'https';
// Import required modules
import routes from '../client/routes';
import { fetchComponentData } from './util/fetchData';
import apiRoute from './routes/index.routes';
import dummyData from './dummyData';
import serverConfig from './config';
// Import connection js connect multiple database.
import Connection from './connection';
//Later

import schema from './graphql';

import * as utils from './util/utils';

import errorHandler from './middleware/error-handler';
import Helper from './util/helper';

import ProfileCtrl from './controllers/profile.controller';

import Logger from '../server/logs/logger'

import cluster from 'cluster';
import * as os from 'os';
var workers = process.env.WORKERS || os.cpus().length;
if (cluster.isMaster && process.env.NODE_ENV !== 'development') {
  //Helper.ConsoleLog('start cluster with %s workers', workers);
  console.log('workers', workers)
  for (var i = 0; i < workers; ++i) {
    var worker = cluster.fork().process;
    console.log('server %s started.', worker.pid);
  }

  cluster.on('exit',
    function (worker) {
      console.log('server %s died. restart...', worker.process.pid); cluster.fork();


    });
} else {







  //Check and Create Folder require
  Helper.CheckRequireFolder();
  // Set native promises as mongoose promise
  mongoose.Promise = global.Promise;
  global.appRoot = path.resolve(__dirname);
  // MongoDB Connection
  /*mongoose.connect(serverConfig.mongoURL, (error) => {
    if (error) {
      console.error('Please make sure Mongodb is installed and running!'); // eslint-disable-line no-console
      throw error;
    }
   
    // feed some dummy data in DB.
    //dummyData();
  });*/

  // Apply body Parser and server public assets and routes





  app.use(morgan('[:date] :method :url HTTP/:http-version :status :res[content-length] - :response-time ms', {
    stream: Logger.stream
  }))



  app.use(morgan("dev"));


  app.use(compression());
  app.use(bodyParser.json({ limit: '20mb' }));
  app.use(bodyParser.urlencoded({ limit: '20mb', extended: true }));

  app.use(Express.static(path.resolve(__dirname, '../dist/client')));
  app.use(Express.static(path.resolve(__dirname, '../dist/server')));
  app.set('views', path.join(__dirname));
  app.set('view engine', 'ejs');







  app.use((req, res, next) => {
    if (req.query && req.query.env == 'root')
      next()
    else
      ProfileCtrl.Authenication(req, res, next)
  });

  app.use("/api", apiRoute);



  // GraphQL API
  if (serverConfig.env == "dev") {
    app.use('/graphql', graphqlHTTP(() => ({
      schema: schema,
      graphiql: true,
      pretty: true
    })))
  }



  app.use(errorHandler())

  //middleware check accesstoken

  /*app.get('/api', function (req, res) {
    res.render('uploadfile')
  })*/





  // // Render Initial HTML
  // const renderFullPage = (html, initialState) => {
  //   const head = Helmet.rewind();

  //   // Import Manifests
  //   const assetsManifest = process.env.webpackAssets && JSON.parse(process.env.webpackAssets);
  //   const chunkManifest = process.env.webpackChunkAssets && JSON.parse(process.env.webpackChunkAssets);

  //   return `
  //     <!doctype html>
  //     <html>
  //       <head>
  //         ${head.base.toString()}
  //         ${head.title.toString()}
  //         ${head.meta.toString()}
  //         ${head.link.toString()}
  //         ${head.script.toString()}

  //         ${process.env.NODE_ENV === 'production' ? `<link rel='stylesheet' href='${assetsManifest['/app.css']}' />` : ''}
  //         <link href='https://fonts.googleapis.com/css?family=Lato:400,300,700' rel='stylesheet' type='text/css'/>
  //         <link rel="shortcut icon" href="http://res.cloudinary.com/hashnode/image/upload/v1455629445/static_imgs/mern/mern-favicon-circle-fill.png" type="image/png" />
  //       </head>
  //       <body>
  //         <div id="root">${html}</div>
  //         <script>
  //           window.__INITIAL_STATE__ = ${JSON.stringify(initialState)};
  //           ${process.env.NODE_ENV === 'production' ?
  //           `//<![CDATA[
  //           window.webpackManifest = ${JSON.stringify(chunkManifest)};
  //           //]]>` : ''}
  //         </script>
  //         <script src='${process.env.NODE_ENV === 'production' ? assetsManifest['/vendor.js'] : '/vendor.js'}'></script>
  //         <script src='${process.env.NODE_ENV === 'production' ? assetsManifest['/app.js'] : '/app.js'}'></script>
  //       </body>
  //     </html>
  //   `;
  // };

  // const renderError = err => {
  //   const softTab = '&#32;&#32;&#32;&#32;';
  //   const errTrace = process.env.NODE_ENV !== 'production' ?
  //     `:<br><br><pre style="color:red">${softTab}${err.stack.replace(/\n/g, `<br>${softTab}`)}</pre>` : '';
  //   return renderFullPage(`Server Error${errTrace}`, {});
  // };

  //app.use('/graphql', bodyParser.json(), graphqlExpress({schema : schema.ProfileSchema}));
  //app.use('/graphiql', graphiqlExpress({endpointURL: '/graphql'}));




  // Server Side Rendering based on routes matched by React-router.
  // app.use((req, res, next) => {
  //   match({ routes, location: req.url }, (err, redirectLocation, renderProps) => {
  //     if (err) {
  //       return res.status(500).end(renderError(err));
  //     }

  //     if (redirectLocation) {
  //       return res.redirect(302, redirectLocation.pathname + redirectLocation.search);
  //     }

  //     if (!renderProps) {
  //       return next();
  //     }

  //     const store = configureStore();

  //     return fetchComponentData(store, renderProps.components, renderProps.params)
  //       .then(() => {
  //         const initialView = renderToString(
  //           <Provider store={store}>
  //             <IntlWrapper>
  //               <RouterContext {...renderProps} />
  //             </IntlWrapper>
  //           </Provider>
  //         );
  //         const finalState = store.getState();

  //         res
  //           .set('Content-Type', 'text/html')
  //           .status(200)
  //           .attachment(filename)
  //           .end(renderFullPage(initialView, finalState));
  //       })
  //       .catch((error) => next(error));
  //   });
  // });



  process.on('unhandledRejection', (reason, p) => {
    console.log('Unhandled Rejection at: Promise', p, 'reason:', reason);
    // application specific logging, throwing an error, or other logic here
  })

  let startHttps = serverConfig.check_https || false;
  let https = serverConfig.https_file || {};
  let optionsServer = {};
  if (https
    && fs.existsSync(https.key)
    && fs.existsSync(https.cert)
    && fs.existsSync(https.ca_bundle)) {
    try {
      optionsServer = {
        key: fs.readFileSync(https.key),
        cert: fs.readFileSync(https.cert),
        ca: [
          fs.readFileSync(https.ca_bundle) // PEM format
        ]
      };
    } catch (ex) {
      console.log(ex);
      console.log("Set up https fail change to http !!!");
      startHttps = false;
      optionsServer = {};
    }

  }


  let server = null;
  if (startHttps) {
    console.log("Server running https");
    server = httpsServer.createServer(optionsServer, app);
  } else {
    server = httpServer.createServer(app);
  }

  // start app
  if (server) {
    server.listen(serverConfig.port, (error) => {
      if (!error) {
        console.log(`MERN is running on port: ${serverConfig.port}! Build something amazing!`); // eslint-disable-line
      }
    });
  }

  /*app.listen(serverConfig.port, (error) => {
    if (!error) {
      console.log(`MERN is running on port: ${serverConfig.port}! Build something amazing!`); // eslint-disable-line
    }
  });*/
}
export default app;
