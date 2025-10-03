import { Router } from 'express';
import PostSchema from '../graphql/schema/post'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
// Controller 
import PostController from '../controllers/post.controller';
const router = new Router();

//Test model 
import PostModel from '../models/post';
import AppProfileModel from '../models/app_profile';
import Media from '../models/media';

import * as Utils from '../util/utils';

import fs from 'fs';
import path from 'path';
import Q, { async } from 'q';


import moment from 'moment'

import request from 'request'

// import sharp from 'sharp';

import multer from 'multer';

router.use(async (req, res, next) => {
  // Do some thing
  console.log(' use execute !!!')
  try {
    console.log(' all execute !!')

    var originalUrl = req.originalUrl;

    console.log(' ================**************> all execute !!', originalUrl)

    if (originalUrl.indexOf('/api/post/post-social') > -1) {


      let present = moment().subtract(10, 'minutes').toISOString();

      console.log("present", present)


      let count_posts = await PostModel.Model.count({ creator: req.current_user._id, created_time: { $gte: present } }).exec();


      console.log('counttttt', count_posts)

      if (count_posts >= 10) {


        Utils.pushNoti(null, req.current_user._id, {
          postId: null
        }, 100, ' hiện tại bạn không thể đăng bài vì spam quá nhiều')


        return next('Bạn spam quá nhiều nên hiện tại không thể đăng bài')

      } else
        next()


    } else

      next()
  } catch (error) {
    next(error)
  }
})

const storage = multer.diskStorage({
  destination: function (req, file, callback) {

    callback(null, 'server/storage/')
  },
  filename: function (req, file, callback) {
    callback(null, (new Date).getTime() + path.extname(file.originalname))
  }
})

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, callback) {

    console.log('file upload', file, typeof file, typeof file.path)
    var ext = path.extname(file.originalname)

    //&& ext !== '.mov' && ext.toLowerCase() !== '.webm' && ext !== '.mkv'
    if (ext !== '.png' && ext !== '.jpg' && ext !== '.gif' && ext !== '.jpeg' && ext !== '.mp4' && ext !== '.3gp')
      return callback("Format file can not upload", false); //format images

    callback(null, true)
  }
})

// Get all Posts
//.route('/posts').get(PostController.getPosts);

// Get one post by cuid
//.route('/posts/:cuid').get(PostController.getPost);

// Add a new Post
//.route('/posts').post(PostController.addPost);

// Delete a post by cuid
//.route('/posts/:cuid').delete(PostController.deletePost);

/*.all('/*', function (req, res, next) {

  try {
    console.log(' all execute !!')
    req.current_user = req.current_user || { _id: '59ed8a58eba7378d5c2f55a1' }
    next()
  } catch (error) {
    next(error)
  }

})*/

router

  // .get('/test/:name', (req, res, next) => {

  //   let name = req.params.name

  //   Utils.test(name, res)
  // })



  .get("/getSuggest-follow", async (req, res, next) => {
    PostController.GetSuggestFollow(req, res, next)
  })
  .get("/list", async (req, res, next) => {
    // console.log("/api/post/list");
    PostController.GetNewFeeds(req, res, next);
  })


  .get('/get-images/:name', function (req, res, next) {

    //to do get image
    var name = req.params.name;
    var readFile = path.join(__dirname, '../', '/storage/', name);
    var dir = fs.createReadStream(readFile);
    // dir.pipe(res);


    // const roundedCorners = new Buffer(
    //   '<svg><rect x="0" y="0" width="200" height="200" rx="50" ry="50"/></svg>'
    // );

    // const roundedCornerResizer =
    //   sharp()
    //     .resize(200, 200)
    //     .overlayWith(roundedCorners, { cutout: true })
    //     .png();

    // dir
    //   .pipe(roundedCornerResizer)
    //   .pipe(res)


    dir.on('open', function () {
      // This just pipes the read stream to the response object (which goes to the client)
      dir.pipe(res);
    });

    // This catches any errors that happen while creating the readable stream (usually invalid names)
    dir.on('error', function (err) {
      res.end(err);
    })

  })

  .post('/post-social', upload.any(), function (req, res, next) {

    var body = req.body;
    // console.log('??? body herrrreee', body)




    body.content = body.content || req.query.content || "";
    body.type = body.type || req.query.type || '';
    body.link = body.link || req.query.link || '';



    if (!body)
      return next(Utils.createErrorCallback('field requried'));

    var newSocial = {
      creator: req.current_user._id,
      content: body.content || '',
      link: body.link || '',
      hashtag: body.hashtag || req.query.hashtag && JSON.parse(req.query.hashtag) || [],
      tagIds: body.tagIds || req.query.tagIds && JSON.parse(req.query.tagIds) || []
    };



    if (!body.link && (body.type == 'image' || body.type == 'video')) {
      var files = req.files;
      var uploadFromMediaServer = body.files;

      if (files || uploadFromMediaServer) {

        Utils.UploadImageToBinary(files, uploadFromMediaServer, body.type, res, function (err, files) {
          if (err)

            return next(err);


          if (files.length > 0) {



            var promise = [];
            var mediaIds = [];
            files.forEach(function (element) {
              if (element && element.url) {
                console.log('urrrrrl', element.url)
                var newMedia = {
                  creator: req.current_user._id,
                  url: element.url,
                  nameCDN: element.nameCDN,
                  type: body.type,
                  thumbnail: element.thumbnail || null
                }

                promise.push(Media.Model.create(newMedia).then(function (scc) {
                  mediaIds.push(scc._id);
                }, function (err) {
                  return next(err);
                }))
              }
            }, this);

            Q.all(promise).then(function () {



              if (body.type == 'image')
                newSocial.images = mediaIds;
              else
                newSocial.video = mediaIds[0];

              if (body.type == "image") {
                newSocial.type = "image"
              }
              if (body.type == "video") {
                newSocial.type = "video"
              }
              if (body.link && body.link != "") {
                newSocial.type == "sharelink"
              }


              PostModel.Model.create(newSocial).then(function (data) {



                var query = data.images && data.images.length ? { _id: { $in: data.images } } : { _id: { $in: [data.video] } }

                Media.Model.find(query).then(function (succ) {
                  console.log('succ.url', succ)

                  if (succ[0] && succ[0].url && (succ[0].url.indexOf('rz-vd') > -1 || succ[0].url.indexOf('rzvd/') > -1)) {


                    Utils.pushNoti(null, data.creator, {
                      postId: data._id
                    }, 100,
                      'video của bạn đã được xử lý')

                  } else {
                    var reData = JSON.parse(JSON.stringify(data));

                    if (body.type == 'image')
                      reData.images = succ;
                    else
                      reData.video = succ

                    delete reData.keywords
                    delete reData.removeDiacriticsArray
                    delete reData.removeDiacriticsContent

                    return Helper.ReturnSuccess(res, reData)
                  }
                })

              }, function (err) {

                return next(err);
              })
            })
          } else {
            createPost(newSocial, res)
          }
        });
      } else
        createPost(newSocial, res)


    } else {

      delete req.files;
      if (body.link && body.link != '') {
        newSocial.type = "sharelink";
      }
      createPost(newSocial, res)

    }

    function createPost(newSocial, res) {

      PostModel.Model.create(newSocial).then(function (data) {
        var data = JSON.parse(JSON.stringify(data));
        delete data.keywords
        delete data.removeDiacriticsArray
        delete data.removeDiacriticsContent
        return Helper.ReturnSuccess(res, data)
      })
    }

  })

  .post('/edit/:id', function (req, res, next) {
    console.log("/api/post/edit/:id");
    PostController.Edit(req, res, next);
  })


  .put('/like_unlike/:postId', (req, res, next) => {
    PostController.Like_Unlike_Post(req, res, next)
  })

  //stream video

  .get('/video/:name', function (req, res) {
    console.log("/api/post/video/:name");
    var name = req.params.name;
    var p = path.join(__dirname, '../', '/storage/', name);
    const stat = fs.statSync(p)

    console.log('stat', stat, stat.size)

    const fileSize = stat.size



    const range = req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-")
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1
      const chunksize = (end - start) + 1
      const file = fs.createReadStream(p, { start, end })
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      }
      res.writeHead(206, head);
      file.pipe(res);

    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      }
      res.writeHead(200, head)
      fs.createReadStream(p).pipe(res)
    }
  })

  .post("/create", async (req, res, next) => {
    console.log("/api/post/create");
    return res.send(await PostController.Create(Helper.GetDataBodyFromRequest(req)));
  })

  .get('/:id/comments', function (req, res, next) {
    PostController.GetComment(req, res, next);
  })

  // .get('/hashtag/:hashtag', function (req, res, next) {
  //   console.log("/api/post/:hashtags");
  //   PostController.GetPostWithHashtag(req, res, next);
  // })
  .get('/user_like/:likes', function (req, res, next) {
    PostController.Get_User_Like(req, res, next);
  })

  .put('/:id/:status', function (req, res, next) {
    console.log("/api/post/:id/status");
    PostController.ChangeStatus(req, res, next);
  })

  .delete('/:id', function (req, res, next) {
    console.log("/api/post/:id");
    PostController.Delete(req, res, next);
  })



  .get('/search-keyword', function (req, res, next) {

    console.log('search with keyword or hastag')
    PostController.Search_Post(req, res, next)

  })


  .put('/push-noti', function (req, res, next) {
    let body = req.body;
    Utils.pushNoti(body.currentUser, body.toId, body.object, body.type, body.content, body.action);
    res.end()
  })





/*router.use("/", bodyParser.json(), graphqlExpress({
  schema: PostSchema,
  formatResponse: Helper.FormatResponseData
}))*/

export default router;



