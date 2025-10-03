import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper';
import * as Utils from '../util/utils'

// Model 
import CommentModel from '../models/comment';
import NotificationModel from '../models/notification';
import ActivityModel from '../models/activity';
import ProfileSocialModel from '../models/profile_social';
import BlockModel from '../models/block_list';
// Config
import Config from '../config';



const Schema = mongoose.Schema;



const postSchema = new Schema({
  creator: {
    type: Schema.Types.ObjectId,
    required: true
  },
  content: {
    type: String,
    text: true,
    default: ""
  },
  removeDiacriticsContent: {
    type: String
  },
  removeDiacriticsArray: [
    { type: String }
  ],
  keywords: [
    { type: String }
  ],

  images: [
    {
      type: Schema.Types.ObjectId
    }
  ],
  video: {
    type: Schema.Types.ObjectId
  },

  link: {
    type: String
  },
  likes: [
    {
      type: Schema.Types.ObjectId
    }
  ],
  status: {
    type: String,
    enum: ['public', 'friends', 'private'],
    default: 'public',
    lowercase: true,
    required: true
  },

  hashtag: {
    type: Array
  },
  tagIds: {
    type: Array
  },
  created_time: {
    type: Date,
    default: Date.now,
    required: true
  },
  modified_time: {
    type: Date,
    default: Date.now,
    required: true
  },
  deleted: {
    type: Number,
    default: 0
  },
  active: {
    type: Number,
    default: 1
  },
  edited: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    enum: ['post', 'video', 'image', 'sharelink'],
    default: 'post',
    lowercase: true
  }
}, { collection: "posts", versionKey: false });

postSchema.index({
  creator: 1,
  hashtag: 1,
  content: "text",
  likes: 1
})






// postSchema.index({ '$**': 'text' })


// ----------

postSchema.pre('save', function (next) {
  let sef = this;

  if (sef.content) {
    let tempStr = sef.content.trim();
    console.log(" sef.content ", sef.content);
    let contentLowerCase = tempStr.toLowerCase()
    sef.removeDiacriticsContent = Utils.removeDiacritics(contentLowerCase);
    sef.removeDiacriticsArray = sef.removeDiacriticsContent && sef.removeDiacriticsContent.split(' ') || [];
    sef.keywords = contentLowerCase.split(' ');

    console.log('test', sef)

    next()
  } else
    next()



})


postSchema.pre('save', function (next) {
  let sef = this;
  if (!sef.isNew) {
    sef.modified_time = new Date();
    next()
  }
  else {

    sef.wasNew = sef.isNew;
    let activity = {
      creator: sef.creator,
      post: sef._id,
      action: 'new post'
    };
    ActivityModel.Model.create(activity);
    next()
  }

})

postSchema.post('save', async (doc, next) => {
  console.log('doc.wasNew', doc.wasNew)

  if (doc.wasNew) {
    let postId = doc._id;
    // Find list follow by creator
    let userCreated = await ProfileSocialModel.Model.findById(doc.creator);

    let userFollowings = await ProfileSocialModel.Model.find({ following: doc.creator })
    console.log(userFollowings);

    if (userFollowings) {

      let content = '';
      if (doc.type == 'post')
        content = ' vừa đăng bài. '
      if (doc.type == 'video')
        content = ' đã tải lên video. '
      if (doc.type == 'image')
        content = ' vừa đăng hình ảnh mới. '
      if (doc.type == 'sharelink')
        content = ' vừa chia sẻ đường dẫn. '



      userFollowings.forEach(follow => {
        let newNotification = new NotificationModel.Model();
        newNotification.title = userCreated.first_name + ' ' + userCreated.last_name + content;
        newNotification.body = userCreated.first_name + ' ' + userCreated.last_name + content
        newNotification.extra = {
          postId: postId
        },
          newNotification.type = 100 //for post
        newNotification.action = 'post'
        newNotification.post = postId;
        newNotification.creator = follow._id;
        newNotification.actionId = doc.creator;
        NotificationModel.Create(newNotification)
      });
    };

    if (doc.tagIds && doc.tagIds.length) {
      // let tagIds = doc.tagIds.map(element => {
      //   if (element && element._id && element._id.toString() !== doc.creator.toString())
      //     return element && element._id
      // });
      // let tagUsers = await ProfileSocialModel.Model.find({ _id: { $in: tagIds } }).then();
      setTimeout(() => {
        doc.tagIds.forEach(element => {
          if (element && element._id && element._id.toString() !== doc.creator.toString()) {
            let newNotification = new NotificationModel.Model();
            newNotification = {
              title: userCreated.first_name + ' ' + userCreated.last_name + ' đã nhắc đến bạn trong một bài đăng',
              body: userCreated.first_name + ' ' + userCreated.last_name + ' đã nhắc đến bạn trong một bài đăng',
              extra: {
                postId: postId
              },
              type: 104,
              action: 'post',
              post: postId,
              creator: mongoose.Types.ObjectId(element._id)
            }
            NotificationModel.Create(newNotification)
          }
        })
      }, 1000);


    }



    next()
  } else
    next()


})


postSchema.pre('findOneAndUpdate', function (next) {
  let time = new Date()
  this.update({}, { modified_time: time });
  let sef = this;
  let likes = sef.getUpdate().$set.likes;
  if (likes) {
    console.log('this likes', likes)

    next()

  } else
    next()
})

const PostModel = Connection.main.model('Post', postSchema, "posts");

export default {
  Model: PostModel,
  GetList: async (condition, limit, skip, sort, options) => {
    const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
    condition = query.condition;
    limit = query.limit;
    skip = query.skip;
    sort = query.sort;
    options = query.options;
    let fields = {
      'creator.app_profile.password': 0
    }
    if (options.fields) {
      fields = options.fields;
    }

    if (options.creator) {
      console.log('check creator')
      condition.creator = mongoose.Types.ObjectId(options.creator);

      let checkCreator = await ProfileSocialModel.Model.findById(options.creator);


      console.log('check hereeeeeeee', checkCreator)
      if (checkCreator.active == 0 || checkCreator.deleted == 1)
        return Utils.createErrorCallback('user invalid')

    }

    condition.active = 1;
    condition.deleted = 0;
    console.log('condition', condition)

    let posts = await PostModel.aggregate({ $match: condition })
      .lookup({
        from: 'profiles_social',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator'
      })
      .unwind({
        path: "$creator",
        preserveNullAndEmptyArrays: true
      })
      .lookup({
        from: 'multimedia',
        localField: 'images',
        foreignField: '_id',
        as: 'images'
      })
      .lookup({
        from: 'multimedia',
        localField: 'video',
        foreignField: '_id',
        as: 'video'
      })
      .unwind({
        path: "$video",
        preserveNullAndEmptyArrays: true
      })
      .lookup({
        from: 'profiles_social',
        localField: 'comments',
        foreignField: '_id',
        as: 'comments'
      })
      .lookup({
        from: 'profiles_social',
        localField: 'likes',
        foreignField: '_id',
        as: 'likes'
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .project(fields)
      .exec().catch((ex) => {
        console.log(ex);
      });

    var owner = options && options.owner || null;
    var current_following = options.current_user_following || null
    if (posts && posts.length) {

      for (var i = 0, length = posts.length; i < length; i++) {
        var post = posts[i];
        posts[i].liked = 0;
        posts[i].like_count = post.likes && post.likes.length ? post.likes.length : 0;

        if (post.likes && post.likes.length > 0 && owner) {
          for (var j = 0; j < post.likes.length; j++) {
            let like = post.likes[j];
            if (like._id.toString() === owner.toString()) {
              posts[i].liked = 1;
            }
          }
        }

        posts[i].comment_count = await CommentModel.CommentCountByPostId(post._id)

        if (post.creator && post.creator.avatar && post.creator.avatar.url) {
          let avatarUrl = post.creator.avatar.url
          if (avatarUrl) {
            let domain = Helper.GetDomainFromSubDomain(Config.image_app_url);
            if (avatarUrl.indexOf(domain) === -1) {
              posts[i].creator.avatar.url = domain + avatarUrl;
            }
          }
        }

        let host = Config.url_server;
        let newMediaHosthost = Config.new_media_ip;
        if (post.images.length) {
          post.images.forEach(function (element) {



            if (element && element.url) {
              // console.log('??? name cDn', element.nameCDN)
              if (element.nameCDN && Config.use_CDN) {
                console.log('??? name cDn', element.nameCDN)
                delete element.url;
                element.url = JSON.parse(JSON.stringify(Config.Domain_CDN + element.nameCDN));
                delete element.nameCDN
              } else {


                if (element.url.indexOf(host) < 0) {




                  if (element.url.indexOf('/new-media/') > -1) {
                    element.url = newMediaHosthost + element.url
                  } else
                    host = Helper.GetDomainFromSubDomain(Config.url_server)
                  if (host.indexOf(":" + Config.port) == -1) {
                    host += ":" + Config.port
                  }
                  element.url = host + element.url;
                }

              }
            }

          })
        }

        if (post.video) {
          console.log('?')
          post.video.url = post.video.url && post.video.url.indexOf(host) < 0 ? post.video.url.indexOf('/new-media/') > -1 ? newMediaHosthost + post.video.url : host + post.video.url : ""
          post.video.thumbnail = post.video.thumbnail && post.video.thumbnail.indexOf(host) < 0 ? host + post.video.thumbnail : ""
          console.log("video url ", post.video.url);
        }

        post.followed = 0;
        post.creator.followed = 0;
        if (post.creator && current_following) {

          current_following.forEach(function (element) {

            // console.log('elemnet', typeof element, element, post.creator._id)
            if (element) {
              if (element.toString() == post.creator._id.toString()) {
                post.followed = 1;
                post.creator.followed = 1
              }
            }
          }, this)

        }

        if (post.creator) {
          if (post.creator._id.toString() == owner.toString())
            post.followed = 1;

        }

        delete post.likes;
        delete post.creator.following
        delete post.keywords;
        delete post.removeDiacriticsArray;
        delete post.removeDiacriticsContent;



        if (i == posts.length - 1) {
          console.log(posts.length)
          //sort followed
          return posts.sort(function (a, b) {
            return b.followed - a.followed
          })

          return posts

        }

      }



    }
    else
      return []
  },
  FindByID: async (id, options) => {
    options === undefined ? {} : options;
    console.log("options", options);
    var current_following = options && options.current_following || null;

    let posts = await PostModel.aggregate()
      .match({ _id: mongoose.Types.ObjectId(id), active: 1, deleted: 0 })
      .lookup({
        from: 'profiles_social',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator'
      })
      .unwind({
        path: "$creator",
        preserveNullAndEmptyArrays: true
      })
      .lookup({
        from: 'multimedia',
        localField: 'images',
        foreignField: '_id',
        as: 'images'
      })
      .lookup({
        from: 'multimedia',
        localField: 'video',
        foreignField: '_id',
        as: 'video'
      })
      .unwind({
        path: "$video",
        preserveNullAndEmptyArrays: true
      })
      .lookup({
        from: 'profiles_social',
        localField: 'comments',
        foreignField: '_id',
        as: 'comments'
      })
      .lookup({
        from: 'profiles_social',
        localField: 'likes',
        foreignField: '_id',
        as: 'likes'
      })
      .exec();

    let post = null
    if (posts.length > 0) {
      post = posts[0];
    }

    if (!post) {
      return {}
    }
    if (post.active == 0 || post.deleted == 1)
      return {}

    if (!post.creator || post.creator.active == 0 || post.creator.deleted == 1) {
      return {}
    }

    let owner = options && options.owner || null;


    post.like_count = post.likes && post.likes.length ? post.likes.length : 0

    post.comment_count = await CommentModel.CommentCountByPostId(post._id)

    if (post.creator && post.creator.avatar && post.creator.avatar.url) {
      let avatarUrl = post.creator.avatar.url
      let domain = Helper.GetDomainFromSubDomain(Config.image_app_url);
      if (avatarUrl.indexOf(domain) < 0) {
        post.creator.avatar.url = domain + avatarUrl;
      }
    }


    post.liked = 0

    if (post.likes && post.likes.length > 0 && owner) {
      for (var j = 0; j < post.likes.length; j++) {
        let like = post.likes[j];
        if (like && like._id.toString() === owner.toString()) {
          post.liked = 1;
        }
      }
    }

    let host = Config.url_server;
    if (post.images.length) {
      post.images.forEach(function (element) {
        if (element && element.url) {
          host = Helper.GetDomainFromSubDomain(Config.url_server);
          if (host.indexOf(":" + Config.port) == -1) {
            host += ":" + Config.port
          }
          if (element.url.indexOf(host) < 0) {
            element.url = host + element.url;
          }
        }
      })
    }

    if (post.video) {
      console.log('?')
      post.video.url = post.video.url && post.video.url.indexOf(host) < 0 ? host + post.video.url : ""
      post.video.thumbnail = post.video.thumbnail && post.video.thumbnail.indexOf(host) < 0 ? host + post.video.thumbnail : ""

    }


    post.followed = 0;
    if (post.creator && post.creator._id && current_following) {

      current_following.forEach(function (element) {

        console.log('elemnet', typeof element, element, post.creator._id)
        if (element) {
          if (element.toString() == post.creator._id.toString()) {
            post.followed = 1;
          }
        }
      }, this)
    }

    if (!options.getlike) {
      delete post.likes;
    }

    delete post.creator.following
    delete post.keywords;
    delete post.removeDiacriticsArray;
    delete post.removeDiacriticsContent;

    return post;
  },
  Create: async (post) => {
    return await PostModel.create(post);
  },
  LikeCount: async (id) => {
    let profile = await PostModel.findById(id);
    let like_count = profile.likes && profile.likes.length ? profile.likes.length : 0;

    return like_count;
  },
  GetCommentByPostID: async (id, options) => {
    let limit = null;
    let skip = null;
    let sort = null;
    let condition = {};
    const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
    condition = query.condition;
    limit = query.limit;
    skip = query.skip;
    sort = query.sort;

    if (options.limit) {
      limit = options.limit;
    }

    if (options.skip) {
      skip = options.skip;
    }

    if (options.page && options.page > 1) {
      skip = (options.page - 1) * limit;
    }

    if (options.showAll) {
      limit = 1000;
      skip = 0;
    }

    PostModel.aggregate({})
      .match({ _id: mongoose.Types.ObjectId(id), active: 1, deleted: 0 })
      .unwind({ path: 'comments' })
      .lookup({
        from: 'comments',
        localField: 'comments',
        foreignField: '_id',
        as: 'comment'
      })
      .sort()
      .exec()
      .catch((err) => {
        console.log(err);
      })
  },
  GetListUserLike: async (id, limit, skip, sort, options) => {
    let condition = { _id: mongoose.Types.ObjectId(id) };
    const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
    condition = query.condition;
    limit = query.limit;
    skip = query.skip;
    sort = query.sort;
    options = query.options;
    let isShowALl = false;
    if (options.showAll) {
      isShowALl = true;
    }

    let result = await PostModel.aggregate()
      .match({ _id: mongoose.Types.ObjectId(id) })
      .lookup({
        from: 'profiles_social',
        localField: 'likes',
        foreignField: '_id',
        as: 'likes'
      })
      .unwind({
        path: "$likes",
        preserveNullAndEmptyArrays: true
      })
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .project({
        likes: 1
      })
      .exec();

    console.log(result);
    result = result || [];
    let listProfileLike = [];
    for (var i = 0; i < result.length; i++) {
      var profile = result[i].likes;
      if (profile && profile.avatar && profile.avatar.url) {
        let avatarUrl = profile.avatar.url;
        if (avatarUrl) {
          let domain = Helper.GetDomainFromSubDomain(Config.image_app_url);
          if (avatarUrl.indexOf(domain) === -1) {
            profile.avatar.url = domain + avatarUrl;
          }
          listProfileLike.push(profile)
        }
      }
    }

    return listProfileLike;
  },
  GetListDeactiveUserPost: async () => {



    let results = await PostModel.aggregate()
      .lookup({
        from: 'profiles_social',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator'
      })
      .unwind({
        path: "$creator",
        preserveNullAndEmptyArrays: true
      })
      .match({
        $or: [
          { 'creator.active': 0 },
          { 'creator.deleted': 1 }
        ]
      })
      .group({
        _id: '$creator._id'
      })
      .exec();


    console.log('resutls', results)



    return results.map(function (element) {
      if (element && element._id)
        return element._id

    })


  }
}


