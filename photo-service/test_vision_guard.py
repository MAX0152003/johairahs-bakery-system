import unittest
import numpy as np
from vision_guard import source_guard,mask_agreement,alpha_crop_bounds,ranked_candidates

class VisionGuard(unittest.TestCase):
    def setUp(self):
        self.src=np.full((100,100,4),255,np.uint8)
        self.src[20:80,25:75,:3]=[25,90,140]
        self.src[35:55,35:65,:3]=250
        self.a=np.zeros((100,100),np.float32);self.a[20:80,25:75]=1
    def test_preserves_white_print(self):
        self.assertTrue(source_guard(self.src,self.a)[0])
        damaged=self.a.copy();damaged[35:55,35:65]=0
        self.assertEqual(source_guard(self.src,damaged),(False,"pale-interior-lost"))
    def test_rejects_frame_and_existing_alpha(self):
        a=self.a.copy();a[0,50]=.8
        self.assertFalse(source_guard(self.src,a)[0])
        src=self.src.copy();src[0,:,3]=0
        self.assertFalse(source_guard(src,self.a)[0])
    def test_candidate_consensus(self):
        a=self.a.copy();b=a.copy();b[20:22,25:75]=0
        self.assertGreater(mask_agreement(a,b),.9)
        self.assertEqual(len(ranked_candidates(self.src,{"one":a,"two":b})),2)
        self.assertEqual(len(ranked_candidates(self.src,{"one":a})),1)
    def test_crop_retains_fractional_alpha(self):
        a=self.a.copy();a[18,50]=.003
        self.assertEqual(alpha_crop_bounds(a),(25,18,75,80,5))
    def test_invalid_mask(self):
        a=self.a.copy();a[0,0]=np.nan
        with self.assertRaises(ValueError):source_guard(self.src,a)
if __name__=="__main__":unittest.main()
