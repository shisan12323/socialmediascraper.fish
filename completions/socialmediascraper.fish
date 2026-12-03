# No network or setup in completion. This helper reads only an already-installed catalog.
function __socialmediascraper_complete_operations
    if type -q node
        set -l helper (functions --details socialmediascraper | string replace -r '/[^/]+$' '/__socialmediascraper.cjs')
        if test -f "$helper"
            command node "$helper" __complete 2>/dev/null
        end
    end
end
complete -c socialmediascraper -f
complete -c socialmediascraper -n '__fish_use_subcommand' -a setup -d 'Download and verify the fixed free client'
complete -c socialmediascraper -n '__fish_use_subcommand' -a search -d 'Search the dated offline operation catalog'
complete -c socialmediascraper -n '__fish_use_subcommand' -a inspect -d 'Inspect one operation'
complete -c socialmediascraper -n '__fish_use_subcommand' -a preview -d 'Preview a request; never send it'
complete -c socialmediascraper -n '__fish_seen_subcommand_from inspect preview' -a '(__socialmediascraper_complete_operations)'
