const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin'); 
const ngAnnotatePlugin = require('ng-annotate-webpack-plugin');
let webpackJson = require('./webpack.config.json')
const webpack = require('webpack'); 


module.exports = webpackJson