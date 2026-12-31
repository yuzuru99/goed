# Sealed final comparison inputs

These SHA-256 sums are recorded before the final answer key arrives, so the comparison code cannot be tuned to it:

- `bench/pages.json` `2743d126a1f664ff2a2425a2ddbeefaee7d78f4a5ea1c082ee55bd1e8b42bccf`
- `bench/next.json` `8fe74945c203f4890eb633d120c32c8f474f409d0c15e19d9dc4d60b16c3441f`
- `bench/photos.json` `189eb1fd2a82f36a71c7420c855690bef2217002285f25a65c129b629abd16c7`

A second set is used because the first ten photos led to the two-reading change and are excluded from the final result.

The pages were added after their sums in commit `f4defd5`. The sums of the second photo set were pushed before the photos were added: the sums with commit `484f4d3`, the photos in `20a2c07`.

The JPEG hashes are recorded per photo in `bench/photos.json`; live and replay runs verify them too.
