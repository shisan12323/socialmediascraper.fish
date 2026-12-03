function socialmediascraper --description 'Search, inspect and preview dated SocialMediaScraper requests without sending data requests'
    if not type -q node
        echo 'socialmediascraper requires Node >=20 on Linux x64' >&2
        return 127
    end
    set -l helper (dirname (status --current-filename))/__socialmediascraper.cjs
    command node $helper $argv
end
