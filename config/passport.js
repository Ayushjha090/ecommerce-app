const fs = require('fs');
const path = require('path');
const {Strategy: JwtStrategy, ExtractJwt} = require('passport-jwt');

const prisma = require('../services/prisma');
const config = require('../config');

const PATH_TO_KEY = path.join(__dirname, '..', 'certs', "public.pem");
const PUB_KEY = fs.readFileSync(PATH_TO_KEY, 'utf8');

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: PUB_KEY,
  algorithms: [config.jwtAlgorithm],
  passReqToCallback: true, 
};

module.exports = (passport) => {
  passport.use(
    new JwtStrategy(options, async (req, jwt_payload, done) => {
      try {
        const session = await prisma.session.findUnique({
          where: { token: jwt_payload.jti, deletedAt: null },
        });
        if (!session || session.expiresAt < new Date()) {
          return done(null, false);
        }
        
        const user = await prisma.user.findUnique({
          where: { id: jwt_payload.id, deletedAt: null },
        });
        if (user && user.isActive) {
          return done(null, user);
        }
        return done(null, false);
      } catch (error) {
        return done(error, false);
      }
    })
  );
};