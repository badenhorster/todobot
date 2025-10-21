# WebPush configuration
# Generate VAPID keys by running:
# ruby -e "require 'openssl'; key = OpenSSL::PKey::EC.generate('prime256v1'); puts 'Public Key:'; puts [key.public_key.to_bn.to_s(2)].pack('m0').delete('\n'); puts 'Private Key:'; puts [key.private_key.to_s(2)].pack('m0').delete('\n')"
#
# For development, using test keys. In production, set these as environment variables.

Rails.application.config.webpush = {
  vapid: {
    subject: ENV.fetch("VAPID_SUBJECT", "mailto:admin@example.com"),
    public_key: ENV.fetch("VAPID_PUBLIC_KEY", "BK67ptSjzgRZjjoSAsLMSmLdEYiXC_mTGUnycvx0SB79JTherrqEuV2aQNjSRaRWcq5s5m57nFJhF6VHdDAAXjw="),
    private_key: ENV.fetch("VAPID_PRIVATE_KEY", "24ZtoWdCh1vikiIjpEf2X5e7QdbSEVJR-RF7ZcDb2Zk=")
  }
}
