module.exports = {
  activate(api) {
    const NETEASE_API_BASE = 'https://music.163.com'

    // Cookie storage
    let cookies = {}

    async function loadCookies() {
      try {
        const stored = await api.storage.get('cookies')
        if (stored) cookies = stored
      } catch (e) {}
    }

    async function saveCookies() {
      await api.storage.set('cookies', cookies)
    }

    function getCookieHeader() {
      const parts = []
      for (const [key, value] of Object.entries(cookies)) {
        parts.push(key + '=' + value)
      }
      return parts.join('; ')
    }

    async function neteaseFetch(endpoint, options) {
      options = options || {}
      var url = endpoint.indexOf('http') === 0 ? endpoint : NETEASE_API_BASE + endpoint
      var headers = {
        'Referer': 'https://music.163.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      }
      if (options.headers) {
        for (var k in options.headers) {
          headers[k] = options.headers[k]
        }
      }
      var cookieHeader = getCookieHeader()
      if (cookieHeader) {
        headers['Cookie'] = cookieHeader
      }

      var res = await fetch(url, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body,
      })

      // Parse and save cookies
      var setCookie = res.headers.get('set-cookie')
      if (setCookie) {
        var cookieList = setCookie.split(',')
        for (var i = 0; i < cookieList.length; i++) {
          var kv = cookieList[i].split(';')[0]
          var eq = kv.indexOf('=')
          if (eq > 0) {
            var ck = kv.slice(0, eq).trim()
            var cv = kv.slice(eq + 1).trim()
            cookies[ck] = cv
          }
        }
        await saveCookies()
      }

      return res
    }

    // ── MD5 (public domain implementation) ──────────────────
    function md5cycle(x, k) {
      var a = x[0], b = x[1], c = x[2], d = x[3]
      function add32(a, b) { return (a + b) & 0xFFFFFFFF }
      function cmn(q, a, b, x, s, t) {
        a = add32(add32(a, q), add32(x, t))
        return add32((a << s) | (a >>> (32 - s)), b)
      }
      function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t) }
      function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t) }
      function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t) }
      function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t) }

      a = ff(a, b, c, d, k[0], 7, -680876936);  d = ff(d, a, b, c, k[1], 12, -389564586)
      c = ff(c, d, a, b, k[2], 17,  606105819);  b = ff(b, c, d, a, k[3], 22, -1044525330)
      a = ff(a, b, c, d, k[4], 7, -176418897);   d = ff(d, a, b, c, k[5], 12,  1200080426)
      c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983)
      a = ff(a, b, c, d, k[8], 7,  1770035416);  d = ff(d, a, b, c, k[9], 12, -1958414417)
      c = ff(c, d, a, b, k[10], 17, -42063);     b = ff(b, c, d, a, k[11], 22, -1990404162)
      a = ff(a, b, c, d, k[12], 7,  1804603682); d = ff(d, a, b, c, k[13], 12, -40341101)
      c = ff(c, d, a, b, k[14], 17, -1502002290);b = ff(b, c, d, a, k[15], 22,  1236535329)
      a = gg(a, b, c, d, k[1], 5, -165796510);   d = gg(d, a, b, c, k[6], 9, -1069501632)
      c = gg(c, d, a, b, k[11], 14,  643717713); b = gg(b, c, d, a, k[0], 20, -373897302)
      a = gg(a, b, c, d, k[5], 5, -701558691);   d = gg(d, a, b, c, k[10], 9,  38016083)
      c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848)
      a = gg(a, b, c, d, k[9], 5,  568446438);   d = gg(d, a, b, c, k[14], 9, -1019803690)
      c = gg(c, d, a, b, k[3], 14, -187363961);  b = gg(b, c, d, a, k[8], 20,  1163531501)
      a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784)
      c = gg(c, d, a, b, k[7], 14,  1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734)
      a = hh(a, b, c, d, k[5], 4, -378558);      d = hh(d, a, b, c, k[8], 11, -2022574463)
      c = hh(c, d, a, b, k[11], 16,  1839030562);b = hh(b, c, d, a, k[14], 23, -35309556)
      a = hh(a, b, c, d, k[1], 4, -1530992060);  d = hh(d, a, b, c, k[4], 11,  1272893353)
      c = hh(c, d, a, b, k[7], 16, -155497632);  b = hh(b, c, d, a, k[10], 23, -1094730640)
      a = hh(a, b, c, d, k[13], 4,  681279174);  d = hh(d, a, b, c, k[0], 11, -358537222)
      c = hh(c, d, a, b, k[3], 16, -722521979);  b = hh(b, c, d, a, k[6], 23,  76029189)
      a = hh(a, b, c, d, k[9], 4, -640364487);   d = hh(d, a, b, c, k[12], 11, -421815835)
      c = hh(c, d, a, b, k[15], 16,  530742520); b = hh(b, c, d, a, k[2], 23, -995338651)
      a = ii(a, b, c, d, k[0], 6, -198630844);   d = ii(d, a, b, c, k[7], 10,  1126891415)
      c = ii(c, d, a, b, k[14], 15, -1416354905);b = ii(b, c, d, a, k[5], 21, -57434055)
      a = ii(a, b, c, d, k[12], 6,  1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606)
      c = ii(c, d, a, b, k[10], 15, -1051523);   b = ii(b, c, d, a, k[1], 21, -2054922799)
      a = ii(a, b, c, d, k[8], 6,  1873313359);  d = ii(d, a, b, c, k[15], 10, -30611744)
      c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21,  1309151649)
      a = ii(a, b, c, d, k[4], 6, -145523070);   d = ii(d, a, b, c, k[11], 10, -1120210379)
      c = ii(c, d, a, b, k[2], 15,  718787259);  b = ii(b, c, d, a, k[9], 21, -343485551)
      x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3])
    }
    function md5blk(s) {
      var md5blks = [], i
      for (i = 0; i < 64; i += 4) {
        md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24)
      }
      return md5blks
    }
    function md5Raw(s) {
      var n = s.length, state = [1732584193, -271733879, -1732584194, 271733878], i
      for (i = 64; i <= s.length; i += 64) {
        md5cycle(state, md5blk(s.substring(i - 64, i)))
      }
      s = s.substring(i - 64)
      var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      for (i = 0; i < s.length; i++)
        tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3)
      tail[i >> 2] |= 0x80 << ((i % 4) << 3)
      if (i > 55) {
        md5cycle(state, tail)
        for (i = 0; i < 16; i++) tail[i] = 0
      }
      tail[14] = n * 8
      tail[15] = (n * 8) >>> 31 ? (n * 8) / 4294967296 : 0
      md5cycle(state, tail)
      return state
    }
    function md5Digest(state) {
      var s = ''
      for (var i = 0; i < 4; i++) {
        for (var j = 0; j < 4; j++) {
          s += String.fromCharCode((state[i] >>> (j * 8)) & 0xff)
        }
      }
      return s
    }

    // ── Netease image URL encryption ──────────────────────
    function encryptPicId(picId) {
      var key = '3go8&$8*3*3h0k(2)2'
      var id = String(picId)
      var xorStr = ''
      for (var i = 0; i < id.length; i++) {
        xorStr += String.fromCharCode(id.charCodeAt(i) ^ key.charCodeAt(i % key.length))
      }
      var hash = md5Digest(md5Raw(xorStr))
      var b64 = btoa(hash)
      return b64.replace(/\+/g, '-').replace(/\//g, '_')
    }

    function getAlbumCoverUrl(picId) {
      if (!picId || picId === 0) return undefined
      var enc = encryptPicId(picId)
      return 'https://p2.music.126.net/' + enc + '/' + picId + '.jpg'
    }

    // Fetch image and convert to base64 data URI
    async function fetchCoverAsDataUri(picUrl) {
      if (!picUrl) return undefined
      try {
        var res = await fetch(picUrl)
        if (!res.ok) return undefined
        var buf = await res.arrayBuffer()
        var bytes = new Uint8Array(buf)
        var mime = 'image/jpeg'
        if (bytes[0] === 0x89 && bytes[1] === 0x50) mime = 'image/png'
        else if (bytes[0] === 0xff && bytes[1] === 0xd8) mime = 'image/jpeg'
        else if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57) mime = 'image/webp'
        var base64 = Buffer.from(buf).toString('base64')
        return 'data:' + mime + ';base64,' + base64
      } catch (e) {
        return undefined
      }
    }

    // Search
    async function search(keyword, limit) {
      limit = limit || 20
      var res = await neteaseFetch('/api/search/get/web?s=' + encodeURIComponent(keyword) + '&type=1&offset=0&total=true&limit=' + limit)
      // picId exceeds JS safe integer range (2^53), so convert to string before JSON.parse
      var text = await res.text()
      text = text.replace(/"picId":(\d+)/g, '"picId":"$1"')
      var data = JSON.parse(text)

      if (!data.result || !data.result.songs) {
        return { provider: 'netease', songs: [], hasMore: false }
      }

      var songs = []
      for (var i = 0; i < data.result.songs.length; i++) {
        var s = data.result.songs[i]
        var artists = []
        for (var j = 0; j < s.artists.length; j++) {
          artists.push(s.artists[j].name)
        }
        // picId is now a string, safe for encryption
        var picId = s.album ? s.album.picId : '0'
        var coverUrl = getAlbumCoverUrl(picId)
        songs.push({
          id: String(s.id),
          name: s.name,
          artists: artists,
          album: s.album ? s.album.name || '' : '',
          duration: Math.round(s.duration / 1000),
          provider: 'netease',
          cover: coverUrl,
        })
      }

      return {
        provider: 'netease',
        songs: songs,
        hasMore: data.result.songCount > limit,
      }
    }

    // Get song URL
    async function getSongUrl(songId, quality) {
      var qualityMap = {
        low: 64000,
        standard: 128000,
        high: 192000,
        lossless: 320000,
        hires: 999000,
      }
      var br = qualityMap[quality] || 128000

      var res = await neteaseFetch('/api/song/enhance/player/url?ids=[' + songId + ']&br=' + br)
      var data = await res.json()

      if (!data.data || !data.data[0]) return null

      var item = data.data[0]
      return {
        url: item.url,
        format: item.type || 'mp3',
        bitrate: item.br,
        size: item.size,
      }
    }

    // Get lyrics
    async function getLyrics(songId) {
      var res = await neteaseFetch('/api/song/lyric?id=' + songId + '&lv=1&kv=1&tv=1')
      var data = await res.json()

      return {
        lrc: data.lrc && data.lrc.lyric ? data.lrc.lyric : '',
        translatedLrc: data.tlyric && data.tlyric.lyric ? data.tlyric.lyric : undefined,
      }
    }

    // Register hooks
    api.hooks.intercept('musicGet:search', async (ctx, next) => {
      var keyword = ctx.data.keyword
      var limit = ctx.data.limit || 20
      var result = await search(keyword, limit)
      ctx.data.results = [result]
      await next()
    })

    api.hooks.intercept('musicGet:download', async (ctx, next) => {
      var song = ctx.data.song
      var quality = ctx.data.quality || 'standard'

      // Fetch audio URL and lyrics independently — failure of one should not block the other
      var urlInfo = null
      var audioError = null
      try {
        urlInfo = await getSongUrl(song.id, quality)
      } catch (err) {
        audioError = String(err)
        console.error('[music-get] getSongUrl failed for ' + song.name + ' (id=' + song.id + '):', err)
      }

      var lyrics = { lrc: '', translatedLrc: undefined }
      var lyricsError = null
      try {
        lyrics = await getLyrics(song.id)
      } catch (err) {
        lyricsError = String(err)
        console.error('[music-get] getLyrics failed for ' + song.name + ' (id=' + song.id + '):', err)
      }

      ctx.data.audioUrl = urlInfo && urlInfo.url ? urlInfo.url : null
      ctx.data.format = urlInfo && urlInfo.format ? urlInfo.format : 'mp3'
      ctx.data.bitrate = urlInfo && urlInfo.bitrate ? urlInfo.bitrate : 0
      ctx.data.size = urlInfo && urlInfo.size ? urlInfo.size : 0
      ctx.data.lrc = lyrics.lrc
      ctx.data.translatedLrc = lyrics.translatedLrc
      ctx.data.audioError = audioError
      ctx.data.lyricsError = lyricsError
      // Pass through song metadata for sidecar import
      ctx.data.title = song.name
      ctx.data.artist = song.artists.join(', ')
      ctx.data.album = song.album || ''
      ctx.data.duration = song.duration || 0
      // If song.cover is already a data URI, pass it through; otherwise fetch and convert
      if (song.cover && song.cover.startsWith('data:')) {
        ctx.data.coverBase64 = song.cover.split(',')[1]
      } else if (song.cover) {
        var coverUri = await fetchCoverAsDataUri(song.cover)
        if (coverUri) {
          ctx.data.coverBase64 = coverUri.split(',')[1]
        }
      }

      await next()
    })

    // QR Login hooks (placeholder)
    api.hooks.intercept('musicGet:qrLogin', async (ctx, next) => {
      ctx.data.session = {
        provider: 'netease',
        key: 'demo-key',
        qrUrl: 'https://music.163.com',
        expiresAt: Date.now() + 300000,
      }
      await next()
    })

    api.hooks.intercept('musicGet:pollQrLogin', async (ctx, next) => {
      ctx.data.result = {
        status: 'expired',
        message: 'QR login not fully implemented',
      }
      await next()
    })

    api.hooks.intercept('musicGet:setCookie', async (ctx, next) => {
      var provider = ctx.data.provider
      var cookie = ctx.data.cookie
      if (provider === 'netease') {
        cookies['MUSIC_U'] = cookie
        await saveCookies()
      }
      await next()
    })

    // Load saved cookies
    loadCookies().catch(function () {})

    console.log('[music-get] plugin activated')
  },

  deactivate() {
    console.log('[music-get] plugin deactivated')
  },
}
